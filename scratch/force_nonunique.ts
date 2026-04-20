import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    console.log("Forcing non-unique index on userId...")
    // In MySQL, we drop the unique one and add a regular one
    try { await prisma.$executeRaw`ALTER TABLE intern_auth DROP INDEX userId` } catch(e) { console.log("intern_auth INDEX userId drop failed or already gone") }
    try { await prisma.$executeRaw`CREATE INDEX userId ON intern_auth(userId)` } catch(e) { console.log("intern_auth INDEX userId create failed") }
    
    try { await prisma.$executeRaw`ALTER TABLE admin_auth DROP INDEX userId` } catch(e) { console.log("admin_auth INDEX userId drop failed or already gone") }
    try { await prisma.$executeRaw`CREATE INDEX userId ON admin_auth(userId)` } catch(e) { console.log("admin_auth INDEX userId create failed") }

    console.log("Indices updated. Checking result for intern_auth...")
    const indexes: any[] = await prisma.$queryRaw`SHOW INDEX FROM intern_auth`
    console.log(JSON.stringify(indexes, null, 2))
    
  } catch (error) {
    console.error("Critical failure during index update:", error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
