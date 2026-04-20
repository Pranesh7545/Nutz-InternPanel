const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const columns = await prisma.$queryRaw`SHOW COLUMNS FROM intern_auth`;
    console.log("Columns in intern_auth:", JSON.stringify(columns, null, 2));
    
    const adminColumns = await prisma.$queryRaw`SHOW COLUMNS FROM admin_auth`;
    console.log("Columns in admin_auth:", JSON.stringify(adminColumns, null, 2));
  } catch (err) {
    console.error("Error inspecting columns:", err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
