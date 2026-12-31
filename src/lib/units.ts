/** Unit conversion data: categories of units with factors to a base unit,
 *  plus the SEO unit-pair pages served at /unit/[pair]/. */

export interface Unit {
  id: string;
  name: string;
  /** multiply by this to get the category's base unit (linear units) */
  factor: number;
}

export interface UnitCategory {
  id: string;
  name: string;
  units: Unit[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: "length",
    name: "Length",
    units: [
      { id: "mm", name: "Millimeters", factor: 0.001 },
      { id: "cm", name: "Centimeters", factor: 0.01 },
      { id: "m", name: "Meters", factor: 1 },
      { id: "km", name: "Kilometers", factor: 1000 },
      { id: "inches", name: "Inches", factor: 0.0254 },
      { id: "feet", name: "Feet", factor: 0.3048 },
      { id: "yards", name: "Yards", factor: 0.9144 },
      { id: "miles", name: "Miles", factor: 1609.344 },
    ],
  },
  {
    id: "weight",
    name: "Weight",
    units: [
      { id: "mg", name: "Milligrams", factor: 0.000001 },
      { id: "grams", name: "Grams", factor: 0.001 },
      { id: "kg", name: "Kilograms", factor: 1 },
      { id: "tonnes", name: "Tonnes", factor: 1000 },
      { id: "ounces", name: "Ounces", factor: 0.028349523125 },
      { id: "lbs", name: "Pounds", factor: 0.45359237 },
      { id: "stone", name: "Stone", factor: 6.35029318 },
    ],
  },
  {
    id: "volume",
    name: "Volume",
    units: [
      { id: "ml", name: "Milliliters", factor: 0.001 },
      { id: "liters", name: "Liters", factor: 1 },
      { id: "cups", name: "Cups (US)", factor: 0.2365882365 },
      { id: "pints", name: "Pints (US)", factor: 0.473176473 },
      { id: "gallons", name: "Gallons (US)", factor: 3.785411784 },
      { id: "oz", name: "Fluid ounces (US)", factor: 0.0295735295625 },
    ],
  },
  {
    id: "area",
    name: "Area",
    units: [
      { id: "sqm", name: "Square meters", factor: 1 },
      { id: "sqft", name: "Square feet", factor: 0.09290304 },
      { id: "sqyd", name: "Square yards", factor: 0.83612736 },
      { id: "acres", name: "Acres", factor: 4046.8564224 },
      { id: "hectares", name: "Hectares", factor: 10000 },
    ],
  },
  {
    id: "temperature",
    name: "Temperature",
    units: [
      { id: "celsius", name: "Celsius (°C)", factor: 1 },
      { id: "fahrenheit", name: "Fahrenheit (°F)", factor: 1 },
      { id: "kelvin", name: "Kelvin (K)", factor: 1 },
    ],
  },
];

/** convert between two units of one category; handles temperature specially */
export function convertUnit(catId: string, from: string, to: string, value: number): number {
  if (catId === "temperature") {
    let c: number;
    if (from === "celsius") c = value;
    else if (from === "fahrenheit") c = ((value - 32) * 5) / 9;
    else c = value - 273.15;
    if (to === "celsius") return c;
    if (to === "fahrenheit") return (c * 9) / 5 + 32;
    return c + 273.15;
  }
  const cat = UNIT_CATEGORIES.find((c) => c.id === catId);
  const f = cat?.units.find((u) => u.id === from);
  const t = cat?.units.find((u) => u.id === to);
  if (!f || !t) return NaN;
  return (value * f.factor) / t.factor;
}

export function findUnit(catId: string, unitId: string): Unit | undefined {
  return UNIT_CATEGORIES.find((c) => c.id === catId)?.units.find((u) => u.id === unitId);
}

/* ------------------------- SEO unit pages ------------------------- */

export interface UnitPair {
  slug: string;
  cat: string;
  from: string;
  to: string;
  /** one line of context for the page intro */
  why: string;
}

const u = (slug: string, cat: string, from: string, to: string, why: string): UnitPair => ({
  slug,
  cat,
  from,
  to,
  why,
});

export const UNIT_PAIRS: UnitPair[] = [
  u("cm-to-inches", "length", "cm", "inches", "Clothing sizes, screens and DIY plans often mix metric and imperial."),
  u("inches-to-cm", "length", "inches", "cm", "Convert screen sizes, paper formats and US product specs to metric."),
  u("feet-to-meters", "length", "feet", "m", "Real-estate listings, aviation and sports mix feet and meters constantly."),
  u("meters-to-feet", "length", "m", "feet", "Convert heights, room sizes and elevation figures to feet."),
  u("km-to-miles", "length", "km", "miles", "Running, driving distances and speed limits across metric and imperial countries."),
  u("miles-to-km", "length", "miles", "km", "Convert US/UK road distances and race lengths to kilometers."),
  u("mm-to-inches", "length", "mm", "inches", "Engineering drawings and hardware specs often need mm in inches."),
  u("kg-to-lbs", "weight", "kg", "lbs", "Body weight, gym plates and shipping weights across unit systems."),
  u("lbs-to-kg", "weight", "lbs", "kg", "Convert US weights — body weight, dumbbells, packages — to kilograms."),
  u("grams-to-ounces", "weight", "grams", "ounces", "Recipes written for US kitchens measure in ounces."),
  u("ml-to-oz", "volume", "ml", "oz", "Drinks, cosmetics and recipes: milliliters to US fluid ounces."),
  u("liters-to-gallons", "volume", "liters", "gallons", "Fuel economy and tank sizes between metric and US units."),
  u("celsius-to-fahrenheit", "temperature", "celsius", "fahrenheit", "Weather, ovens and fevers — the most-converted units in the world."),
  u("fahrenheit-to-celsius", "temperature", "fahrenheit", "celsius", "Convert US weather forecasts and oven dials to Celsius."),
  u("acres-to-square-feet", "area", "acres", "sqft", "Land listings quote acres; construction plans need square feet."),
];

export function getUnitPair(slug: string): UnitPair | undefined {
  return UNIT_PAIRS.find((p) => p.slug === slug);
}
