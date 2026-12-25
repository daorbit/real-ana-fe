import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { geoArea, geoPath, geoProjection } from "d3-geo";
import { feature } from "topojson-client";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "node_modules/world-atlas/countries-50m.json");
const CODES_FILE = join(ROOT, "src/shared/lib/countryCodes.ts");
const OUTPUT = join(ROOT, "src/features/analytics/components/home/map/worldCountries.json");

const THIN_DEGREES = 0.13;
const MIN_ARC_POINTS = 8;
const MAP_WIDTH = 1000;
const MAP_MIDDLE = 330;

const NAME_CODES = {
  "Antigua and Barb.": "AG", "Bosnia and Herz.": "BA", "Br. Indian Ocean Ter.": "IO", "British Virgin Is.": "VG",
  "Cabo Verde": "CV", "Cayman Is.": "KY", "Central African Rep.": "CF", Congo: "CG", "Cook Is.": "CK", "Côte d'Ivoire": "CI",
  "Dem. Rep. Congo": "CD", "Dominican Rep.": "DO", "Eq. Guinea": "GQ", "Faeroe Is.": "FO", "Falkland Is.": "FK",
  "Fr. Polynesia": "PF", "Fr. S. Antarctic Lands": "TF", "Heard I. and McDonald Is.": "HM", "Hong Kong": "HK",
  Macao: "MO", Macedonia: "MK", "Marshall Is.": "MH", Myanmar: "MM", "N. Mariana Is.": "MP", Palestine: "PS",
  "Pitcairn Is.": "PN", "S. Geo. and the Is.": "GS", "S. Sudan": "SS", "Saint Helena": "SH", "Solomon Is.": "SB",
  "St-Barthélemy": "BL", "St-Martin": "MF", "St. Kitts and Nevis": "KN", "St. Pierre and Miquelon": "PM",
  "St. Vin. and Gren.": "VC", "Sint Maarten": "SX", "São Tomé and Principe": "ST", "Trinidad and Tobago": "TT",
  Turkey: "TR", "Turks and Caicos Is.": "TC", "U.S. Virgin Is.": "VI", "United States of America": "US",
  Vatican: "VA", "W. Sahara": "EH", "Wallis and Futuna Is.": "WF", eSwatini: "SZ", Åland: "AX", Kosovo: "XK",
  "Saint Lucia": "LC",
};

const SHORT_NAMES = { "United States of America": "United States", "Dem. Rep. Congo": "DR Congo" };

function regionCodes() {
  const regions = new Intl.DisplayNames(["en"], { type: "region" });
  const table = readFileSync(CODES_FILE, "utf8").matchAll(/[A-Z]{3}:([A-Z]{2})/g);
  return new Map([...table].map(([, code]) => [regions.of(code), code]));
}

function thinArcs(topology) {
  const [scaleX, scaleY] = topology.transform.scale;
  return topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    const points = arc.map(([dx, dy]) => [(x += dx), (y += dy)]);
    const kept = [points[0]];
    for (const point of points.slice(1, -1)) {
      const last = kept[kept.length - 1];
      if (Math.hypot((point[0] - last[0]) * scaleX, (point[1] - last[1]) * scaleY) >= THIN_DEGREES) kept.push(point);
    }
    kept.push(points[points.length - 1]);
    const line = kept.length < MIN_ARC_POINTS ? points : kept;
    return line.map((point, i) => (i ? [point[0] - line[i - 1][0], point[1] - line[i - 1][1]] : point));
  });
}

function soundPolygons(geometry) {
  const polygons = geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates];
  return polygons.filter((coordinates) => {
    const area = geoArea({ type: "Polygon", coordinates });
    return area > 0 && area < 2 * Math.PI;
  });
}

function mainland(polygons) {
  const area = (coordinates) => geoArea({ type: "Polygon", coordinates });
  const largest = polygons.reduce((best, next) => (area(next) > area(best) ? next : best));
  return { type: "Polygon", coordinates: largest };
}

function pathWriter() {
  let out = "";
  let lastX = 0;
  let lastY = 0;
  const snap = (n) => Math.round(n * 20) / 20;
  const text = (n) => String(Math.round(n * 100) / 100).replace(/^(-?)0\./, "$1.");
  return {
    moveTo(x, y) {
      lastX = snap(x);
      lastY = snap(y);
      out += `M${text(lastX)} ${text(lastY)}`;
    },
    lineTo(x, y) {
      const nextX = snap(x);
      const nextY = snap(y);
      if (nextX === lastX && nextY === lastY) return;
      out += `l${text(nextX - lastX)} ${text(nextY - lastY)}`;
      lastX = nextX;
      lastY = nextY;
    },
    closePath() {
      out += "z";
    },
    arc() {},
    get value() {
      return out;
    },
  };
}

const miller = (lambda, phi) => [lambda, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * phi))];
const projection = geoProjection(miller)
  .scale(MAP_WIDTH / (2 * Math.PI))
  .translate([MAP_WIDTH / 2, MAP_MIDDLE])
  .precision(0.2);
const oneDecimal = (n) => Math.round(n * 10) / 10;

const topology = JSON.parse(readFileSync(SOURCE, "utf8"));
topology.arcs = thinArcs(topology);

const codes = regionCodes();
const measure = geoPath(projection);
const missing = [];

const countries = feature(topology, topology.objects.countries)
  .features.filter((f) => f.geometry && f.properties.name !== "Antarctica")
  .map((f) => {
    const { name } = f.properties;
    const polygons = soundPolygons(f.geometry);
    const writer = pathWriter();
    geoPath(projection, writer)({ type: "MultiPolygon", coordinates: polygons });
    const main = mainland(polygons);
    const code = NAME_CODES[name] ?? codes.get(name) ?? "";
    if (!code) missing.push(name);
    return {
      code,
      name: SHORT_NAMES[name] ?? name,
      anchor: measure.centroid(main).map(oneDecimal),
      bounds: measure.bounds(main).flat().map(oneDecimal),
      path: writer.value,
    };
  });

writeFileSync(OUTPUT, `${JSON.stringify(countries)}\n`);
console.log(`${countries.length} countries, without a code: ${missing.join(", ") || "none"}`);
