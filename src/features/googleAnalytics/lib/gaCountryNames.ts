const ATLAS_NAMES: Record<string, string> = {
  "United States": "United States of America",
  "Türkiye": "Turkey",
  "Bosnia & Herzegovina": "Bosnia and Herz.",
  "Dominican Republic": "Dominican Rep.",
  "Central African Republic": "Central African Rep.",
  "Congo - Kinshasa": "Dem. Rep. Congo",
  "Congo - Brazzaville": "Congo",
  "Côte d’Ivoire": "Côte d'Ivoire",
  "Myanmar (Burma)": "Myanmar",
  "North Macedonia": "Macedonia",
  "South Sudan": "S. Sudan",
  "Eswatini": "eSwatini",
  "Equatorial Guinea": "Eq. Guinea",
  "Solomon Islands": "Solomon Is.",
  "Falkland Islands (Islas Malvinas)": "Falkland Is.",
  "Western Sahara": "W. Sahara",
};

export function atlasCountryName(gaName: string): string {
  return ATLAS_NAMES[gaName] ?? gaName;
}
