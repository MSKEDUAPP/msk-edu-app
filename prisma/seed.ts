import { hash } from "bcryptjs"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const demoChildren = [
  {
    name: "Pip",
    yearLevel: 0,
    avatar: "koala",
    interests: ["animals", "dinosaurs", "music"],
  },
  {
    name: "Leo",
    yearLevel: 1,
    avatar: "penguin",
    interests: ["soccer", "space", "swimming"],
  },
  {
    name: "Maya",
    yearLevel: 3,
    avatar: "fox",
    interests: ["soccer", "dinosaurs", "space"],
  },
  {
    name: "Omar",
    yearLevel: 5,
    avatar: "owl",
    interests: ["cricket", "afl", "swimming", "animals"],
  },
]

async function main() {
  if (process.env.SEED_DEMO !== "true") {
    console.log("SEED_DEMO is not true, so no demo family was created.")
    return
  }

  const email = "demo@wonderquest.local"
  const passwordHash = await hash("wonderquest", 10)
  const pinHash = await hash("1234", 10)
  const parent = await prisma.parent.upsert({
    where: { email },
    update: {},
    create: {
      name: "Alex Demo",
      email,
      passwordHash,
      pinHash,
    },
  })

  for (const child of demoChildren) {
    const existing = await prisma.child.findFirst({
      where: { parentId: parent.id, name: child.name },
    })
    if (existing) continue
    await prisma.child.create({
      data: {
        parentId: parent.id,
        name: child.name,
        yearLevel: child.yearLevel,
        avatar: child.avatar,
        interests: JSON.stringify(child.interests),
      },
    })
  }

  console.log("Demo family is ready: demo@wonderquest.local / wonderquest / PIN 1234")
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
