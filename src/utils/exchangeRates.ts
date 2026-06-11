import { FiatType, CryptoType } from '../types';

export const FIAT_METADATA: Record<FiatType, { name: string; symbol: string; flag: string }> = {
  USD: { name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
  EUR: { name: 'Euro', symbol: '€', flag: '🇪🇺' },
  GBP: { name: 'British Pound', symbol: '£', flag: '🇬🇧' },
  NGN: { name: 'Nigerian Naira', symbol: '₦', flag: '🇳🇬' },
  INR: { name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' }
};

// Base exchange rates relative to 1 USD
export const BASE_FIAT_RATES: Record<FiatType, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  NGN: 1510.0,
  INR: 83.5
};

// Simulate dynamic crypto prices in USD for valuation calculations
export const CRYPTO_PRICES_IN_USD: Record<CryptoType, number> = {
  USDT: 1.0,
  USDC: 1.0,
  BTC: 68450.0,
  ETH: 3520.0
};

/**
 * Converts fiat from one type to another based on given exchange rates relative to USD.
 */
export function convertFiat(
  amount: number,
  from: FiatType,
  to: FiatType,
  rates: Record<FiatType, number> = BASE_FIAT_RATES
): number {
  if (from === to) return amount;
  // Convert from input currency to USD, then from USD to target currency
  const amountInUSD = amount / rates[from];
  return amountInUSD * rates[to];
}

/**
 * Calculates conversion price for 1 crypto unit in target fiat currency
 * when the offer is listed at listingPrice in listingFiat.
 */
export function getConvertedCryptoPrice(
  listingPrice: number,
  listingFiat: FiatType,
  targetFiat: FiatType,
  rates: Record<FiatType, number> = BASE_FIAT_RATES
): number {
  return convertFiat(listingPrice, listingFiat, targetFiat, rates);
}

/**
 * Mutates slightly the rates relative to USD to simulate active stock/FX market ticks
 */
export function tickRates(rates: Record<FiatType, number>): Record<FiatType, number> {
  const nextRates = { ...rates };
  const keys = Object.keys(nextRates) as FiatType[];

  keys.forEach((key) => {
    if (key === 'USD') return; // Base remains 1.0
    const volatility = 0.001; // Max 0.1% change per tick
    const change = 1 + (Math.random() - 0.5) * 2 * volatility;
    nextRates[key] = Number((nextRates[key] * change).toFixed(key === 'NGN' || key === 'INR' ? 2 : 4));
  });

  return nextRates;
}

/**
 * Estimates overall USD valuation of entire crypto portfolio, then converts it to user's preferred fiat
 */
export function getPortfolioValuation(
  balances: Record<CryptoType, number>,
  preferredFiat: FiatType,
  rates: Record<FiatType, number> = BASE_FIAT_RATES
): number {
  let totalUSD = 0;
  (Object.keys(balances) as CryptoType[]).forEach((crypto) => {
    const qty = balances[crypto] || 0;
    const priceUSD = CRYPTO_PRICES_IN_USD[crypto] || 0;
    totalUSD += qty * priceUSD;
  });
  return convertFiat(totalUSD, 'USD', preferredFiat, rates);
}
