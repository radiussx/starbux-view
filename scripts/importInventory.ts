import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import fs from "fs";
import csv from "csv-parser";

const prisma = new PrismaClient();

async function main() {
  const results: any[] = [];

  await new Promise<void>((resolve, reject) => {
    fs.createReadStream("data/inventory_history.csv")
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve())
      .on("error", reject);
  });

  console.log(`Found ${results.length} rows`);

  let imported = 0;
  let skipped = 0;

  for (const row of results) {
    const itemName = String(row["Item ID"] || "").trim();

    if (!itemName || !row["Timestamp"]) {
      console.log("Skipping invalid row:", row);
      skipped++;
      continue;
    }

    // Find item by NAME instead of ID
    const item = await prisma.item.findFirst({
      where: {
        name: itemName,
      },
    });

    if (!item) {
      console.log("\n========================");
      console.log("ITEM NOT FOUND:");
      console.log(itemName);
      console.log("========================\n");
      skipped++;
      continue;
    }

    try {
      await prisma.inventoryHistory.create({
        data: {
          id: String(row["Inventory ID"]).trim(),
          itemId: item.id, // use actual item ID from database
          timestamp: new Date(row["Timestamp"]),
          onHand: Number(row["On Hand"] || 0),
          pullRequired: Number(row["Pull Required"] || 0),
          updatedBy: String(row["Updated by"] || "").trim(),
          pullTime: String(row["Pull time"] || "").trim(),
        },
      });

      imported++;
    } catch (error) {
      console.log("\n========================");
      console.log("FAILED ROW:");
      console.log(row);
      console.log("========================\n");
      throw error;
    }
  }

  console.log(`Imported ${imported} rows`);
  console.log(`Skipped ${skipped} rows`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });