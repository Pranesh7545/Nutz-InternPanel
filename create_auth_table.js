const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Attempting to create auth tables manually...");
  try {
     // Create admin_auth
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`admin_auth\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`admin_id\` INT UNIQUE NOT NULL,
        \`token\` VARCHAR(255),
        \`status\` VARCHAR(20) NOT NULL,
        \`updated_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        CONSTRAINT \`admin_auth_admin_id_fkey\` FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("SUCCESS: admin_auth table verified.");

    // Create intern_auth
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`intern_auth\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`intern_id\` INT UNIQUE NOT NULL,
        \`status\` VARCHAR(20) NOT NULL,
        \`updated_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        CONSTRAINT \`intern_auth_intern_id_fkey\` FOREIGN KEY (\`intern_id\`) REFERENCES \`intern\`(\`id\`) ON DELETE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("SUCCESS: intern_auth table verified.");

  } catch (error) {
    console.error("FAILURE: Could not create tables.");
    console.error(error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
