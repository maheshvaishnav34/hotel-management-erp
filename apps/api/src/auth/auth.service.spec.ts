import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import type { PrismaService } from '../common/prisma/prisma.service';

jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn(),
}));

describe('AuthService', () => {
  let authService: AuthService;
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    refreshSession: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const mockJwtService = {
    signAsync: jest.fn().mockResolvedValue('mock-access-token'),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('test-secret'),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    authService = new AuthService(
      mockPrisma as unknown as PrismaService,
      mockJwtService as never,
      mockConfigService as unknown as ConfigService,
    );
  });

  it('registers a new user with hashed password', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.refreshSession.create.mockResolvedValue({ id: 'sess-1' });
    mockPrisma.user.create.mockResolvedValue({
      id: 'usr-1',
      email: 'guest@example.com',
      fullName: 'Guest User',
      role: 'CUSTOMER',
      isEmailVerified: true,
    });

    const result = await authService.register({
      fullName: 'Guest User',
      email: 'guest@example.com',
      password: 'Password123',
    });

    expect(result.user.email).toBe('guest@example.com');
    const createCall = mockPrisma.user.create.mock.calls[0][0];
    expect(createCall.data.passwordHash).not.toBe('Password123');
  });

  it('throws ConflictException when registering duplicate email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'usr-1' });

    await expect(
      authService.register({
        fullName: 'Guest User',
        email: 'guest@example.com',
        password: 'Password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in valid user and returns access + refresh tokens', async () => {
    const passwordHash = await bcrypt.hash('Password123', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'usr-1',
      email: 'guest@example.com',
      fullName: 'Guest User',
      role: 'CUSTOMER',
      isActive: true,
      isEmailVerified: true,
      passwordHash,
    });
    mockPrisma.refreshSession.create.mockResolvedValue({ id: 'ses-1' });

    const result = await authService.login({
      email: 'guest@example.com',
      password: 'Password123',
    });

    expect(result.accessToken).toBe('mock-access-token');
    expect(result.refreshToken).toContain('ses-1.');
  });

  it('throws UnauthorizedException on invalid password', async () => {
    const passwordHash = await bcrypt.hash('Password123', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'usr-1',
      email: 'guest@example.com',
      isActive: true,
      passwordHash,
    });

    await expect(
      authService.login({
        email: 'guest@example.com',
        password: 'WrongPassword',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
