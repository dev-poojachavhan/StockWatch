// Cloudflare API proxy

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export async function onRequest({ request, env }) {
  if (request.method !== "GET") {
    return json({ error: "Method not allowed" }, 405);
  }

  const url = new URL(request.url);
  const provider = url.searchParams.get("provider");
  const symbol = url.searchParams.get("symbol");

  if (!symbol || symbol.length > 100) {
    return json({ error: "Invalid symbol" }, 400);
  }

  let target;

  if (provider === "stock") {
    target = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${env.TWELVE_API_KEY}`;
  } else if (provider === "popular") {
    target = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${env.TWELVE_POPULARSTOCKS_API_KEY}`;
  } else if (provider === "crypto") {
    target = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${env.TWELVE_CRYPTOSTOCKS_API_KEY}`;
  } else if (provider === "candles") {
    const interval = url.searchParams.get("interval");

    const allowedIntervals = ["1day", "1week", "1month"];

    if (!allowedIntervals.includes(interval)) {
      return json({ error: "Invalid interval" }, 400);
    }

    target = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${interval}&apikey=${env.TWELVE_API_KEY}`;
  } else if (provider === "news") {
    target = `https://api.marketaux.com/v1/news/all?symbols=${encodeURIComponent(symbol)}&filter_entities=true&language=en&limit=3&api_token=${env.MARKETAUX_API_KEY}`;
  } else {
    return json({ error: "Invalid provider" }, 400);
  }

  const response = await fetch(target);
  const data = await response.json();

  return json(data, response.status);
}
