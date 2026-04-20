const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  const hashedPassword = bcrypt.hashSync("password123", 10);

  const admin = await prisma.admin.upsert({
    where: { email: "admin@example.com" },
    update: {
      password: hashedPassword,
    },
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: hashedPassword,
      role: "admin",
    },
  });
  console.log({ admin });

  // Create AdminAuth entry
  await prisma.adminAuth.upsert({
    where: { adminId: admin.id },
    update: { status: "active" },
    create: { adminId: admin.id, status: "active" },
  });

  const intern = await prisma.intern.upsert({
    where: { email: "intern@example.com" },
    update: {
      password: hashedPassword,
    },
    create: {
      email: "intern@example.com",
      name: "Pranesh",
      internCode: "0001",
      password: hashedPassword,
      status: "active",
      domain: "Fullstack",
      assignedAdminId: admin.id
    },
  });
  console.log({ intern });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
