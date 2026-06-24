import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
   const response = await fetch(
  process.env.GOOGLE_SCRIPT_URL!,
  {
    cache: "no-store",
  }
);

const rows = await response.json();

console.log(rows);

return Response.json(rows);
    let imported = 0;
    let skipped = 0;

    for (const row of rows) {
      try {
        if (
          !row["Inventory ID"] ||
          !row["Item ID"] ||
          !row["Timestamp"]
        ) {
          skipped++;
          continue;
        }

        const item = await prisma.item.findFirst({
          where: {
            OR: [
              { id: String(row["Item ID"]).trim() },
              { name: String(row["Item ID"]).trim() },
            ],
          },
        });

        if (!item) {
          skipped++;
          continue;
        }

        await prisma.inventoryHistory.create({
          data: {
            id: String(row["Inventory ID"]).trim(),
            itemId: item.id,
            timestamp: new Date(
              row["Timestamp"]
            ),
            onHand: Number(
              row["On Hand"] || 0
            ),
            pullRequired: Number(
              row["Pull Required"] || 0
            ),
            updatedBy: String(
              row["Updated by"] || ""
            ),
            pullTime: String(
              row["Pull time"] || ""
            ),
          },
        });

        imported++;
      } catch {
        skipped++;
      }
    }

    return Response.json({
      success: true,
      imported,
      skipped,
    });
  } catch (error) {
  console.error("SYNC ERROR:", error);

  return Response.json(
    {
      success: false,
      error: String(error),
    },
    {
      status: 500,
    }
  );
}
}
