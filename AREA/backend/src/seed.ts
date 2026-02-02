import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const testUsers = [
    {
      email: "test@area.com",
      name: "Test User",
      password: "password123"
    },
    {
      email: "admin@area.com", 
      name: "Admin User",
      password: "admin123"
    }
  ];

  for (const userData of testUsers) {
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email }
    });

    if (!existingUser) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(userData.password, salt);

      await prisma.user.create({
        data: {
          email: userData.email,
          name: userData.name,
          password_hash: passwordHash,
        },
      });

      console.log(`✅ Created user: ${userData.email}`);
    } else {
      console.log(`ℹ️  User already exists: ${userData.email}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });