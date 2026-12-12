const API_KEY = import.meta.env.VITE_MARKETAUX_API_KEY;

export const fetchStockNews = async (symbol) => {
  try {
    const res = await fetch(
      `/api?provider=news&symbol=${encodeURIComponent(symbol)}`,
    );

    const data = await res.json();

    return data.data || [];
  } catch (err) {
    // console.error("News fetch error:", err);

    return [];
  }
};
