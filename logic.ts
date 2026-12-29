import data from "./data/curriculum.json";
export const { items, scenarios, listeningPrimer } = data;
export type Card = (typeof items)[number];
export type RecordItem = {
  ease: number;
  days: number;
  n: number;
  due: number;
  grade: number;
};
export function rate(
  old: RecordItem | undefined,
  grade: number,
  now = Date.now(),
) {
  const q = [0, 1, 3, 4, 5][grade],
    ease = Math.max(
      1.3,
      (old?.ease ?? 2.5) + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02),
    );
  const n = grade === 1 ? 0 : (old?.n ?? 0) + 1;
  const days =
    n === 0
      ? 0
      : n === 1
        ? grade === 4
          ? 3
          : 1
        : n === 2
          ? 6
          : Math.round(old!.days * ease);
  return { ease, n, days, grade, due: now + (days ? days * 86400000 : 600000) };
}
export function shuffle<T>(list: T[]) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function choices(c: Card) {
  const pool = shuffle(items).sort((a, b) => score(a) - score(b));
  function score(x: Card) {
    return (
      (c.scenarioId === x.scenarioId ? 0 : 20) +
      Math.abs(c.mandarin.length - x.mandarin.length)
    );
  }
  return shuffle([...new Set([c, ...pool].map((x) => x.mandarin))].slice(0, 4));
}
