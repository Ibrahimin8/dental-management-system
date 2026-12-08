import {
  PrismaClient,
  Role,
} from '@prisma/client';

const prisma =
  new PrismaClient();

async function main() {
  console.log(
    'Checking DENTIST users...',
  );

  const dentistUsers =
    await prisma.user.findMany({
      where: {
        role: Role.DENTIST,
      },

      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isActive: true,

        dentist: {
          select: {
            id: true,
          },
        },
      },

      orderBy: {
        id: 'asc',
      },
    });

  let existingProfiles = 0;
  let createdProfiles = 0;

  for (const user of dentistUsers) {
    // ==========================================
    // ALREADY HAS DENTIST PROFILE
    // ==========================================

    if (user.dentist) {
      existingProfiles++;

      console.log(
        `✓ ${user.firstName} ${user.lastName} already has Dentist #${user.dentist.id}`,
      );

      continue;
    }

    // ==========================================
    // CREATE MISSING DENTIST PROFILE
    // ==========================================

    const dentist =
      await prisma.dentist.create({
        data: {
          userId: user.id,
          specialization: null,
          licenseNumber: null,
        },
      });

    createdProfiles++;

    console.log(
      `+ Created Dentist #${dentist.id} for ${user.firstName} ${user.lastName}`,
    );
  }

  console.log('');
  console.log(
    '==========================================',
  );
  console.log(
    'Dentist synchronization completed',
  );
  console.log(
    '==========================================',
  );

  console.log(
    `DENTIST users: ${dentistUsers.length}`,
  );

  console.log(
    `Existing profiles: ${existingProfiles}`,
  );

  console.log(
    `Created profiles: ${createdProfiles}`,
  );
}

main()
  .catch((error) => {
    console.error(
      'Dentist synchronization failed:',
      error,
    );

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });