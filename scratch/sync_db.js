const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Running comprehensive database synchronization...');

    // 1. Task table columns
    try {
        await prisma.$executeRawUnsafe('ALTER TABLE `task` ADD COLUMN `rework_feedback` TEXT NULL;');
        console.log('Added task.rework_feedback');
    } catch (e) {}

    // 2. SupportRequest table
    try {
        await prisma.$executeRawUnsafe(`
            CREATE TABLE IF NOT EXISTS \`support_requests\` (
                \`id\` INTEGER NOT NULL AUTO_INCREMENT,
                \`intern_id\` INTEGER NOT NULL,
                \`admin_id\` INTEGER NOT NULL,
                \`subject\` VARCHAR(255) NOT NULL,
                \`message\` TEXT NOT NULL,
                \`admin_response\` TEXT NULL,
                \`status\` VARCHAR(20) NOT NULL DEFAULT 'pending',
                \`is_read_admin\` BOOLEAN NOT NULL DEFAULT false,
                \`is_read_intern\` BOOLEAN NOT NULL DEFAULT false,
                \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
                \`updated_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
                PRIMARY KEY (\`id\`),
                FOREIGN KEY (\`intern_id\`) REFERENCES \`intern\`(\`id\`) ON DELETE CASCADE,
                FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE CASCADE
            ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
        `);
        console.log('Verified support_requests table');
    } catch (e) {
        console.error('Failed to create support_requests table:', e.message);
    }

    // 3. Intern.profile_image (just in case)
    try {
        await prisma.$executeRawUnsafe('ALTER TABLE \`intern\` ADD COLUMN \`profile_image\` LONGTEXT NULL;');
        console.log('Added intern.profile_image');
    } catch (e) {}

    console.log('Database synchronization complete!');
  } catch (error) {
    console.error('Sync failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
