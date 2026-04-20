const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Running migration...');
    await prisma.$executeRawUnsafe('ALTER TABLE `intern` ADD COLUMN `profile_image` LONGTEXT NULL;');
    console.log('Migration successful!');
  } catch (error) {
    if (error.message.includes('Duplicate column name')) {
      console.log('Column already exists.');
    } else {
      console.error('Migration failed:', error);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main();
