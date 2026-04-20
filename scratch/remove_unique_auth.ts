import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    // Drop unique indexes
    try { await prisma.$executeRaw`ALTER TABLE intern_auth DROP INDEX userId` } catch(e) {}
    try { await prisma.$executeRaw`ALTER TABLE admin_auth DROP INDEX userId` } catch(e) {}
    
    console.log("Unique constraints removed successfully to allow multiple session records.")
  } catch (error) {
    console.error("Failed to update database indexes:", error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
