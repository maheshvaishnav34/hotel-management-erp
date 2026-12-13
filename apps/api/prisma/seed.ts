import { PrismaClient, UserRole, HotelStatus, DiscountType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  // 1. Roles
  const roles = [UserRole.CUSTOMER, UserRole.HOTEL_OWNER, UserRole.ADMIN, UserRole.SUPER_ADMIN];
  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} role` },
    });
  }

  // 2. Users
  const owner = await prisma.user.upsert({
    where: { email: 'partner@stayease.example.com' },
    update: {},
    create: {
      email: 'partner@stayease.example.com',
      fullName: 'Vikram Oberoi',
      passwordHash,
      role: UserRole.HOTEL_OWNER,
      isEmailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'guest@stayease.example.com' },
    update: {},
    create: {
      email: 'guest@stayease.example.com',
      fullName: 'Aarav Mehta',
      passwordHash,
      role: UserRole.CUSTOMER,
      isEmailVerified: true,
    },
  });

  const maheshAdminHash = await bcrypt.hash('Oryou@2026', 12);
  await prisma.user.upsert({
    where: { email: 'mahesh@oryou.in' },
    update: {
      fullName: 'Mahesh Vaishnav',
      passwordHash: maheshAdminHash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isEmailVerified: true,
    },
    create: {
      email: 'mahesh@oryou.in',
      fullName: 'Mahesh Vaishnav',
      passwordHash: maheshAdminHash,
      role: UserRole.SUPER_ADMIN,
      isEmailVerified: true,
    },
  });

  // 3. Amenities
  const amenityNames = ['Free Wi-Fi', 'Infinity Pool', 'Spa & Wellness', 'Breakfast Included'];
  const amenities = [];
  for (const name of amenityNames) {
    const amenity = await prisma.amenity.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    amenities.push(amenity);
  }

  // 4. Sample Hotel & Room
  const hotel = await prisma.hotel.upsert({
    where: { slug: 'the-grand-azure-goa' },
    update: {},
    create: {
      ownerId: owner.id,
      name: 'The Grand Azure Resort & Spa',
      slug: 'the-grand-azure-goa',
      description: 'Sunlit coastal sanctuary with infinity pools and private cabanas.',
      address: 'Calangute Beach Road, North Goa',
      city: 'Goa',
      state: 'Goa',
      starRating: 5,
      status: HotelStatus.ACTIVE,
      rooms: {
        create: {
          name: 'Deluxe Ocean View',
          description: 'Private balcony overlooking the Arabian Sea.',
          bedType: '1 King Bed',
          maxGuests: 2,
          sizeSqFt: 420,
          basePrice: 6499.0,
          totalUnits: 10,
        },
      },
    },
  });

  // 5. Sample Coupon
  await prisma.coupon.upsert({
    where: { code: 'COAST20' },
    update: {},
    create: {
      code: 'COAST20',
      discountType: DiscountType.PERCENTAGE,
      discountValue: 20.0,
      validFrom: new Date('2026-01-01'),
      validUntil: new Date('2027-12-31'),
      isActive: true,
    },
  });

  console.log(`Seeded hotel: ${hotel.name} (${amenities.length} amenities)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
