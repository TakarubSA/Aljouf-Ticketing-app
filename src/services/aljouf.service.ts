// Calls the AlJouf order tracking API and returns its JSON.
export async function fetchTracking(id: number) {
  const language = process.env.ALJOUF_LANGUAGE || "ar";
  const key = process.env.ALJOUF_API_KEY;

  const res = await fetch(
    `https://aljouf.com/index.php?route=common/order_tracking&order_id=${id}&language=${language}&key=${key}`
  );
  if (!res.ok) throw new Error(`AlJouf API returned HTTP ${res.status}`);
  return res.json();
}
