export const BAHT_GOLD_TO_GRAM = 15.244;
export const TROY_OUNCE_TO_GRAM = 31.1035;

export function bahtGoldToGram(bahtGold: number): number {
  return bahtGold * BAHT_GOLD_TO_GRAM;
}

export function gramToBahtGold(gram: number): number {
  return gram / BAHT_GOLD_TO_GRAM;
}

export function gramToTroyOunce(gram: number): number {
  return gram / TROY_OUNCE_TO_GRAM;
}

export function troyOunceToGram(troyOunce: number): number {
  return troyOunce * TROY_OUNCE_TO_GRAM;
}

export function bahtGoldToTroyOunce(bahtGold: number): number {
  return gramToTroyOunce(bahtGoldToGram(bahtGold));
}

export function troyOunceToBahtGold(troyOunce: number): number {
  return gramToBahtGold(troyOunceToGram(troyOunce));
}

export function convertWeight(
  value: number,
  from: 'bahtGold' | 'gram' | 'troyOunce',
  to: 'bahtGold' | 'gram' | 'troyOunce'
): number {
  if (from === to) return value;

  // Convert to gram first
  let grams: number;
  switch (from) {
    case 'bahtGold':
      grams = bahtGoldToGram(value);
      break;
    case 'gram':
      grams = value;
      break;
    case 'troyOunce':
      grams = troyOunceToGram(value);
      break;
  }

  // Convert from gram to target
  switch (to) {
    case 'bahtGold':
      return gramToBahtGold(grams);
    case 'gram':
      return grams;
    case 'troyOunce':
      return gramToTroyOunce(grams);
  }
}
