import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
const prisma = new PrismaClient()

async function main() {
  try {
    const admin = await prisma.admin.findUnique({
      where: { email: 'admin@example.com' }
    })
    
    if (admin) {
      const isMatch = bcrypt.compareSync('admin123', admin.password)
      console.log('Password "admin123" matches hash for admin@example.com:', isMatch)
    } else {
      console.log('Admin admin@example.com not found')
    }
  } catch (err) {
    console.error('Error:', err.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
