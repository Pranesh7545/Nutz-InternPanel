const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Attempting to manually add 'gender' column to 'intern' table...");
  try {
    // Check if column already exists
    const columns = await prisma.$queryRaw`SHOW COLUMNS FROM intern LIKE 'gender'`;
    if (columns.length > 0) {
      console.log("Column 'gender' already exists.");
      return;
    }

    // Add column
    await prisma.$executeRawUnsafe("ALTER TABLE intern ADD COLUMN gender VARCHAR(10) DEFAULT 'Male' AFTER status;");
    console.log("Successfully added 'gender' column.");
  } catch (error) {
    console.error("Error adding column:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
