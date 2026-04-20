import { db } from "../src/lib/db"

async function main() {
  try {
    console.log("Attempting upsert for intern 1...")
    const result = await db.internAuth.upsert({
      where: { userId: 1 },
      update: { accountAuth: "active", token: "test_token" },
      create: { userId: 1, role: "student", accountAuth: "active", token: "test_token" }
    })
    console.log("Success:", result)
  } catch (err) {
    console.error("Error:", err)
  } finally {
    await db.$disconnect()
  }
}

main()
