import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  try {
    const testIntern = await prisma.intern.create({
      data: {
        internCode: '9999',
        name: 'Test',
        email: 'test' + Math.random() + '@example.com',
        password: 'password',
        status: 'active'
      }
    })
    console.log('Intern created:', testIntern.id)

    const auth = await prisma.internAuth.create({
      data: {
        internId: testIntern.id,
        status: 'active'
      }
    })
    console.log('InternAuth created:', auth.id)

    // Cleanup
    await prisma.internAuth.delete({ where: { id: auth.id } })
    await prisma.intern.delete({ where: { id: testIntern.id } })
    console.log('Test successful, cleaned up.')
  } catch (err) {
    console.error('Critical Error:', err.message)
    if (err.stack) console.error(err.stack)
  } finally {
    await prisma.$disconnect()
  }
}

main()
