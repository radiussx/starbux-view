import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function main() {
  const result = await prisma.inventoryHistory.deleteMany();

  console.log(`Deleted ${result.count} rows`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });