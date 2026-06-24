import PullChart from "@/components/PullChart";
import TrendChart from "@/components/TrendChart";

async function getInventoryHistory() {
  const res = await fetch(
    "https://script.google.com/macros/s/AKfycbxXsP9KrsHh1alv7W6Qmdb_7zOHxXbb5ePG4RF-w7rhCO1wQJhyhJpT8i17K43Jqn015w/exec?action=getInventoryHistory",
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch inventory history");
  }

  return res.json();
}

export default async function Dashboard() {
  const rows = await getInventoryHistory();

  const validRows = rows.filter(
    (row: any) =>
      row["Item ID"] &&
      row["Timestamp"]
  );

  // KPI Metrics

  const totalRecords = validRows.length;

  const totalPulls = validRows.reduce(
    (sum: number, row: any) =>
      sum + Number(row["Pull Required"] || 0),
    0
  );

  const avgPull =
    totalRecords > 0
      ? (totalPulls / totalRecords).toFixed(1)
      : "0";

  const outOfStock = validRows.filter(
    (row: any) =>
      Number(row["On Hand"]) === 0
  ).length;

  // Top Pulled Items

  const itemMap = new Map<string, number>();

  validRows.forEach((row: any) => {
    const item = row["Item ID"];

    const pulls = Number(
      row["Pull Required"] || 0
    );

    itemMap.set(
      item,
      (itemMap.get(item) || 0) + pulls
    );
  });

  const chartData = Array.from(
    itemMap.entries()
  )
    .map(([name, pulls]) => ({
      name,
      pulls,
    }))
    .sort((a, b) => b.pulls - a.pulls)
    .slice(0, 10);

  // Daily Trend

  const dailyMap = new Map<string, number>();

  validRows.forEach((row: any) => {
    const date = String(
      row["Timestamp"]
    ).split("T")[0];

    dailyMap.set(
      date,
      (dailyMap.get(date) || 0) +
        Number(row["Pull Required"] || 0)
    );
  });

  const trendData = Array.from(
    dailyMap.entries()
  )
    .map(([date, pulls]) => ({
      date,
      pulls,
    }))
    .sort((a, b) =>
      a.date.localeCompare(b.date)
    );

  // Top Performers

  const top5Items = chartData.slice(0, 5);

  // Out Of Stock Analysis

  const outMap = new Map<string, number>();

  validRows.forEach((row: any) => {
    if (Number(row["On Hand"]) === 0) {
      const item = row["Item ID"];

      outMap.set(
        item,
        (outMap.get(item) || 0) + 1
      );
    }
  });

  const mostOutOfStock = Array.from(
    outMap.entries()
  )
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Recent Records

  const recentRecords = [...validRows]
    .sort(
      (a: any, b: any) =>
        new Date(
          b["Timestamp"]
        ).getTime() -
        new Date(
          a["Timestamp"]
        ).getTime()
    )
    .slice(0, 20);

  return (
    <main className="min-h-screen bg-zinc-100 text-black p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-[#006241] mb-2">
          Starbux View
        </h1>

        <p className="text-zinc-600 mb-10">
          Live Inventory Analytics
        </p>

        {/* KPI CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <Card
            title="Inventory Records"
            value={totalRecords}
          />

          <Card
            title="Total Pulls"
            value={totalPulls}
          />

          <Card
            title="Average Pull"
            value={avgPull}
          />

          <Card
            title="Out Of Stock"
            value={outOfStock}
          />
        </div>

        {/* TOP PULLED ITEMS */}

        <div className="bg-white rounded-2xl shadow p-6 mb-10">
          <h2 className="text-2xl font-bold mb-4">
            Top Pulled Items
          </h2>

          <PullChart data={chartData} />
        </div>

        {/* DAILY TREND */}

        <div className="bg-white rounded-2xl shadow p-6 mb-10">
          <h2 className="text-2xl font-bold mb-4">
            Daily Pull Trend
          </h2>

          <TrendChart data={trendData} />
        </div>

        {/* LEADERBOARDS */}

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-2xl font-bold mb-4">
              Top Performing Items
            </h2>

            <div className="space-y-4">
              {top5Items.map(
                (item, index) => (
                  <div
                    key={item.name}
                    className="flex justify-between border-b pb-2"
                  >
                    <span>
                      #{index + 1}{" "}
                      {item.name}
                    </span>

                    <span className="font-bold text-[#006241]">
                      {item.pulls}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-2xl font-bold mb-4">
              Most Frequently Out Of Stock
            </h2>

            <div className="space-y-4">
              {mostOutOfStock.map(
                (item) => (
                  <div
                    key={item.name}
                    className="flex justify-between border-b pb-2"
                  >
                    <span>
                      {item.name}
                    </span>

                    <span className="font-bold text-red-600">
                      {item.count}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* RECENT INVENTORY */}

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold mb-6">
            Recent Inventory Updates
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">
                    Item
                  </th>

                  <th className="text-left p-3">
                    On Hand
                  </th>

                  <th className="text-left p-3">
                    Pull Required
                  </th>

                  <th className="text-left p-3">
                    Updated By
                  </th>

                  <th className="text-left p-3">
                    Timestamp
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentRecords.map(
                  (
                    row: any,
                    index: number
                  ) => (
                    <tr
                      key={index}
                      className="border-b hover:bg-zinc-50"
                    >
                      <td className="p-3">
                        {row["Item ID"]}
                      </td>

                      <td className="p-3">
                        {row["On Hand"]}
                      </td>

                      <td className="p-3">
                        {
                          row[
                            "Pull Required"
                          ]
                        }
                      </td>

                      <td className="p-3">
                        {
                          row[
                            "Updated by"
                          ]
                        }
                      </td>

                      <td className="p-3">
                        {String(
                          row[
                            "Timestamp"
                          ]
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

function Card({
  title,
  value,
}: {
  title: string;
  value: string | number;
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <div className="text-zinc-500 text-sm">
        {title}
      </div>

      <div className="text-4xl font-bold mt-2 text-[#006241]">
        {value}
      </div>
    </div>
  );
}