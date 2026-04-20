const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Running migration for task table...');
    await prisma.$executeRawUnsafe('ALTER TABLE `task` ADD COLUMN `rework_feedback` TEXT NULL;');
    console.log('Migration successful!');
  } catch (error) {
    if (error.message.includes('Duplicate column name')) {
      console.log('Column rework_feedback already exists.');
    } else {
      console.error('Migration failed:', error);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main();
