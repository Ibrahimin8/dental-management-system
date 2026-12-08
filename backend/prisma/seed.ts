import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = 'Admin@12345';

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: {
      email: 'admin@dental.com',
    },
    update: {},
    create: {
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@dental.com',
      passwordHash,
      phone: '+251900000000',
      role: Role.ADMIN,
    },
  });

  console.log('Admin user created/verified:');
  console.log({
    id: admin.id,
    email: admin.email,
    role: admin.role,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });