import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import fs from "fs";
import csv from "csv-parser";

const prisma = new PrismaClient();

async function main() {
  const results: any[] = [];

  await new Promise<void>((resolve, reject) => {
    fs.createReadStream("data/backuo - Items.csv")
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve())
      .on("error", reject);
  });

  console.log(`Found ${results.length} items`);

  let imported = 0;

  for (const row of results) {
    await prisma.item.create({
      data: {
        id: String(row["Item ID"]).trim(),
        name: String(row["Name"]).trim(),
        category: String(row["Category"]).trim(),

        mon: Number(row["Mon"]),
        tue: Number(row["Tue"]),
        wed: Number(row["Wed"]),
        thu: Number(row["Thu"]),
        fri: Number(row["Fri"]),
        sat: Number(row["Sat"]),
        sun: Number(row["Sun"]),
      },
    });

    imported++;
  }

  console.log(`Imported ${imported} items`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });