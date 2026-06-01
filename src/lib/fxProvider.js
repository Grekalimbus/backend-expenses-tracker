import { FX, roundMoney } from "./expenseUtils.js";

function buildPayload(usdToThb, usdToRub, asOf) {
  return {
    rates: {
      USD_TO_THB: roundMoney(usdToThb),
      USD_TO_RUB: roundMoney(usdToRub),
    },
    asOf,
    source: "live",
  };
}

async function fetchFawazCdn() {
  const urls = [
    "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json",
    "https://latest.currency-api.pages.dev/v1/currencies/usd.json",
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;

      const payload = await response.json();
      const thb = payload.usd?.thb;
      const rub = payload.usd?.rub;
      if (
        typeof thb !== "number" ||
        !Number.isFinite(thb) ||
        typeof rub !== "number" ||
        !Number.isFinite(rub)
      ) {
        continue;
      }

      const asOf =
        typeof payload.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(payload.date)
          ? payload.date
          : new Date().toISOString().slice(0, 10);

      return buildPayload(thb, rub, asOf);
    } catch {
      // try next mirror
    }
  }

  return null;
}

async function fetchFrankfurter() {
  try {
    const response = await fetch(
      "https://api.frankfurter.app/latest?from=USD&to=THB,RUB"
    );
    if (!response.ok) return null;

    const payload = await response.json();
    const usdToThb = payload.rates?.THB;
    const usdToRub = payload.rates?.RUB;
    if (!usdToThb || !usdToRub) return null;

    return buildPayload(usdToThb, usdToRub, payload.date);
  } catch {
    return null;
  }
}

export async function getUsdRates() {
  const primary = await fetchFawazCdn();
  if (primary) return primary;

  const secondary = await fetchFrankfurter();
  if (secondary) return secondary;

  return {
    rates: FX,
    asOf: new Date().toISOString().slice(0, 10),
    source: "fallback",
  };
}
