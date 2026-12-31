/** Car tint: the cars, the shades and what is known about them. One place to change. */
export const tintProduct = "Nano Ceramic Car Tint";
export const homeProduct = "Home Automation";

export const cars = ["suv", "sedan"] as const;
export type Car = (typeof cars)[number];
export const carNames: Record<Car, string> = { suv: "SUV", sedan: "Sedan" };

/** Percent of light that comes in. */
export const shades = [70, 50, 35, 20, 5] as const;
export type Shade = (typeof shades)[number];

/** Reported UAE limit for side and rear windows, in percent of light */
export const UAE_LIMIT = 50;

/** Bars out of five: an impression to compare shades, not a measurement */
export const shadeBars: Record<Shade, { privacy: number; glare: number; view: number }> = {
  70: { privacy: 2, glare: 2, view: 5 },
  50: { privacy: 3, glare: 3, view: 4 },
  35: { privacy: 4, glare: 4, view: 3 },
  20: { privacy: 5, glare: 4, view: 2 },
  5: { privacy: 5, glare: 5, view: 1 },
};

export const isCar = (v: unknown): v is Car => cars.includes(v as Car);
export const isShade = (v: unknown): v is Shade => shades.includes(Number(v) as Shade);
