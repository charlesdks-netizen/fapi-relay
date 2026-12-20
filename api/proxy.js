const ALLOWED = new Set([
  "/futures/data/openInterestHist",
  "/fapi/v1/fundingRate",
  "/fapi/v1/openInterest",
]);

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const u = new URL(req.url, "https://dummy.local");
  const targetPath = u.searchParams.get("__path") || u.pathname;
  if (!ALLOWED.has(targetPath)) {
    return res.status(403).json({ error: "forbidden" });
  }

  u.searchParams.delete("__path");
  const upstream = `https://fapi.binance.com${targetPath}${u.search}`;

  try {
    const r = await fetch(upstream, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json",
      },
    });
    const body = await r.text();
    res.status(r.status);
    res.setHeader("Content-Type", r.headers.get("content-type") || "application/json");
    return res.send(body);
  } catch (e) {
    return res.status(502).json({ error: String(e) });
  }
};
