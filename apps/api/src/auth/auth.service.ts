import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { PrismaService } from '../common/prisma/prisma.service';
import type {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyOtpDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        fullName: dto.fullName.trim(),
        phone: dto.phone?.trim(),
        passwordHash,
        isEmailVerified: true,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isEmailVerified: true,
      },
    });

    const accessToken = await this.signAccessToken(user.id, user.email, user.role);
    const refreshToken = await this.createRefreshSession(user.id);

    try {
      await this.prisma.auditLog?.create({
        data: { userId: user.id, action: 'USER_REGISTERED', entityType: 'User', entityId: user.id },
      });
    } catch {
      // non-fatal
    }

    return {
      accessToken,
      refreshToken,
      user,
      message: 'Registration successful.',
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (user.otpExpiresAt < new Date()) {
      throw new BadRequestException('OTP has expired');
    }

    const valid = await bcrypt.compare(dto.otp, user.otpCodeHash);
    if (!valid) {
      throw new BadRequestException('Invalid OTP');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        otpCodeHash: null,
        otpExpiresAt: null,
      },
    });

    return { message: 'Email verified successfully' };
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.signAccessToken(user.id, user.email, user.role);
    const refreshToken = await this.createRefreshSession(user.id);

    try {
      await this.prisma.auditLog?.create({
        data: { userId: user.id, action: 'USER_LOGIN', entityType: 'User', entityId: user.id },
      });
    } catch {
      // non-fatal
    }

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async refreshTokens(rawRefreshToken: string) {
    const [sessionId, secret] = rawRefreshToken.split('.');
    if (!sessionId || !secret) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const session = await this.prisma.refreshSession.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh session expired or revoked');
    }

    const valid = await bcrypt.compare(secret, session.tokenHash);
    if (!valid) {
      await this.prisma.refreshSession.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.prisma.refreshSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    const accessToken = await this.signAccessToken(
      session.user.id,
      session.user.email,
      session.user.role,
    );
    const newRefreshToken = await this.createRefreshSession(session.user.id);

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(rawRefreshToken?: string) {
    if (!rawRefreshToken) {
      return { message: 'Logged out' };
    }
    const [sessionId] = rawRefreshToken.split('.');
    if (sessionId) {
      await this.prisma.refreshSession.updateMany({
        where: { id: sessionId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { message: 'Logged out' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (user) {
      const token = randomBytes(32).toString('hex');
      const resetTokenHash = await bcrypt.hash(token, 10);
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          resetTokenHash,
          resetTokenExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
    }
    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const users = await this.prisma.user.findMany({
      where: {
        resetTokenHash: { not: null },
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    for (const user of users) {
      if (user.resetTokenHash && (await bcrypt.compare(dto.token, user.resetTokenHash))) {
        const passwordHash = await bcrypt.hash(dto.newPassword, 12);
        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            passwordHash,
            resetTokenHash: null,
            resetTokenExpiresAt: null,
          },
        });
        return { message: 'Password reset successful' };
      }
    }

    throw new BadRequestException('Invalid or expired reset token');
  }

  private async signAccessToken(userId: string, email: string, role: string): Promise<string> {
    return this.jwtService.signAsync(
      { sub: userId, email, role },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'dev-access-secret'),
        expiresIn: '7d',
      },
    );
  }

  private async createRefreshSession(userId: string): Promise<string> {
    const secret = randomBytes(32).toString('hex');
    const tokenHash = await bcrypt.hash(secret, 10);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const session = await this.prisma.refreshSession.create({
      data: { userId, tokenHash, expiresAt },
    });

    return `${session.id}.${secret}`;
  }
}
