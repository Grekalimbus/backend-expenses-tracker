export const FX = {
  USD_TO_THB: 32,
  USD_TO_RUB: 75,
};

export function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

export function convertToTriple(amount, currency, fx = FX) {
  let usd;
  if (currency === "USD") {
    usd = amount;
  } else if (currency === "THB") {
    usd = amount / fx.USD_TO_THB;
  } else {
    usd = amount / fx.USD_TO_RUB;
  }
  const thb = usd * fx.USD_TO_THB;
  const rub = usd * fx.USD_TO_RUB;
  return {
    usd: roundMoney(usd),
    thb: roundMoney(thb),
    rub: roundMoney(rub),
  };
}
