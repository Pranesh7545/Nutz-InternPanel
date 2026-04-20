const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log("Attempting to manually alter intern table...");
    await prisma.$executeRawUnsafe('ALTER TABLE intern MODIFY intern_code VARCHAR(20);');
    console.log("Successfully altered intern_code column!");
  } catch (error) {
    console.error("Error altering table:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
