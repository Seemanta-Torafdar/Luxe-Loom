/**
 * Currency & import pricing utilities for Luxe & Loom (CNY -> BDT).
 */

export function formatCny(amount) {
  const num = Number(amount) || 0;
  return `¥${num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatBdt(amount) {
  const num = Math.round(Number(amount) || 0);
  return `৳${num.toLocaleString('en-US')}`;
}

/**
 * Calculates unit and total BDT pricing breakdown from CNY price and exchange rate.
 * At defaults (120 CNY, rate 17, shipping 300, service 200, qty 1):
 * Converted = 2040, Shipping = 300, Service = 200, Total = 2540.
 */
export function calculateImportBreakdown({
  chinaPriceCny = 0,
  exchangeRate = 17,
  shippingBdt = 300,
  serviceChargeBdt = 200,
  quantity = 1,
}) {
  const qty = Math.max(1, Number(quantity) || 1);
  const cny = Number(chinaPriceCny) || 0;
  const rate = Number(exchangeRate) || 17;
  const shippingUnit = Number(shippingBdt) || 0;
  const serviceUnit = Number(serviceChargeBdt) || 0;

  const unitConvertedBdt = Math.round(cny * rate);
  const unitTotalBdt = unitConvertedBdt + shippingUnit + serviceUnit;

  const totalChinaCny = cny * qty;
  const totalConvertedBdt = unitConvertedBdt * qty;
  const totalShippingBdt = shippingUnit * qty;
  const totalServiceChargeBdt = serviceUnit * qty;
  const grandTotalBdt = totalConvertedBdt + totalShippingBdt + totalServiceChargeBdt;

  return {
    chinaPriceCny: cny,
    exchangeRate: rate,
    unitConvertedBdt,
    unitShippingBdt: shippingUnit,
    unitServiceChargeBdt: serviceUnit,
    unitTotalBdt,
    quantity: qty,
    totalChinaCny,
    totalConvertedBdt,
    totalShippingBdt,
    totalServiceChargeBdt,
    grandTotalBdt,
  };
}
