import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { DEFAULT_COMMISSION_PERCENT, DEFAULT_REGISTRATION_FEE, ROOT_CATEGORIES } from '@marketplace/shared';

const prisma = new PrismaClient();

async function main() {
  await prisma.platformSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      registrationFee: DEFAULT_REGISTRATION_FEE,
      defaultCommissionPercent: DEFAULT_COMMISSION_PERCENT,
      autoCompleteDays: 14,
    },
  });

  for (const [index, cat] of ROOT_CATEGORIES.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, isAdult: cat.isAdult, sortOrder: index },
      create: {
        slug: cat.slug,
        name: cat.name,
        isAdult: cat.isAdult,
        sortOrder: index,
      },
    });

    await prisma.categoryCommission.upsert({
      where: { categoryId: category.id },
      update: {},
      create: {
        categoryId: category.id,
        percent: DEFAULT_COMMISSION_PERCENT,
      },
    });
  }

  const adminPassword = await bcrypt.hash('Admin123!', 10);
  await prisma.user.upsert({
    where: { email: 'admin@marketplace.local' },
    update: {},
    create: {
      email: 'admin@marketplace.local',
      passwordHash: adminPassword,
      role: UserRole.admin,
      firstName: 'Admin',
    },
  });

  const modPassword = await bcrypt.hash('Moderator123!', 10);
  await prisma.user.upsert({
    where: { email: 'moderator@marketplace.local' },
    update: {},
    create: {
      email: 'moderator@marketplace.local',
      passwordHash: modPassword,
      role: UserRole.moderator,
      firstName: 'Moderator',
    },
  });

  console.log('Seed completed');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
