import { ALPHA3_CODES, alpha3ToAlpha2 } from "@/shared/lib/countryCodes";
import { countryShortName } from "@/shared/lib/countries";

const OTHER_NAMES: Record<string, string> = {
  "bosnia & herzegovina": "BA",
  "congo - brazzaville": "CG",
  "congo - kinshasa": "CD",
  "côte d’ivoire": "CI",
  "czech republic": "CZ",
  "hong kong": "HK",
  "ivory coast": "CI",
  macao: "MO",
  macau: "MO",
  "myanmar (burma)": "MM",
  myanmar: "MM",
  palestine: "PS",
  russia: "RU",
  turkey: "TR",
  "türkiye": "TR",
};

let codesByName: Map<string, string> | null = null;

function buildCodes(): Map<string, string> {
  const known = ALPHA3_CODES.map((alpha3) => alpha3ToAlpha2(alpha3)).map(
    (code) => [countryShortName(code).toLowerCase(), code] as const,
  );
  return new Map([...known, ...Object.entries(OTHER_NAMES)]);
}

export function countryCodeByEnglishName(name: string): string | null {
  codesByName ??= buildCodes();
  return codesByName.get(name.toLowerCase()) ?? null;
}
