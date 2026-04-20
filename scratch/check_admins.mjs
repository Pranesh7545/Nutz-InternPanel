import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  try {
    const admins = await prisma.admin.findMany()
    console.log('Admins found:', admins.map(a => ({ id: a.id, email: a.email, name: a.name })))
  } catch (err) {
    console.error('Error fetching admins:', err.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
