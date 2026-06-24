export async function getInventoryHistory() {
  const res = await fetch(
    "YOUR_WEBAPP_URL?action=getInventoryHistory",
    {
      cache: "no-store",
    }
  );

  return res.json();
}