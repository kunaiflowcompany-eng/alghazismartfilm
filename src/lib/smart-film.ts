/**
 * Smart Film prices and the estimate. The single place to change a price:
 * the page, the order card, the saved order and the alert email all read it.
 */
export const filmPrices = {
  /** AED per sq.m, film supplied and installed by our team */
  installed: 550,
  /** AED per sq.m, the film as a product, without installation */
  filmOnly: 499,
  /** AED for one transformer */
  transformer: 500,
  /** One transformer covers this many sq.m. Always rounded up. */
  sqmPerTransformer: 10,
} as const;

export const MAX_SQM = 1000;

export const filmColours = [
  { id: "clear", swatch: "#f4f4f1", image: "/media/shop/film-clear.webp" },
  { id: "graphite", swatch: "#4b4d53", image: "/media/shop/film-graphite.webp" },
  { id: "bronze", swatch: "#8f6d43", image: "/media/shop/film-bronze.webp" },
  { id: "emerald", swatch: "#0a5a35", image: "/media/shop/film-emerald.webp" },
  { id: "sapphire", swatch: "#0c2a86", image: "/media/shop/film-sapphire.webp" },
] as const;

export type FilmColourId = (typeof filmColours)[number]["id"];

export const isFilmColour = (v: unknown): v is FilmColourId =>
  filmColours.some((c) => c.id === v);

export const cleanArea = (sqm: number) =>
  Number.isFinite(sqm) && sqm > 0 ? Math.min(MAX_SQM, Math.round(sqm * 100) / 100) : 0;

export function estimateFilm(sqm: number, installed: boolean) {
  const area = cleanArea(sqm);
  const rate = installed ? filmPrices.installed : filmPrices.filmOnly;
  const transformers = Math.ceil(area / filmPrices.sqmPerTransformer);
  const film = Math.round(area * rate);
  const power = transformers * filmPrices.transformer;
  return { area, rate, transformers, film, power, total: film + power };
}

export const formatAed = (n: number, locale: "en" | "ar" = "en") =>
  locale === "ar" ? `${n.toLocaleString("en-US")} درهم` : `AED ${n.toLocaleString("en-US")}`;
