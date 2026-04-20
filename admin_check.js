const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.adminAuth.findMany()
  .then(console.log)
  .catch(err => {
    console.error("ADMIN_AUTH_ERROR:", err.message);
  })
  .finally(() => prisma.$disconnect());
