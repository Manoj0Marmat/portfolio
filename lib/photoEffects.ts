export const photoEffects = {
  webgl: "Ripple",
  ascii: "Natural portrait",
  terminal: "Eclipse",
  particle: "Stardust",
};
export type PhotoEffect = keyof typeof photoEffects;
export const effectKeys = Object.keys(photoEffects) as PhotoEffect[];
export function isEffect(value: unknown): value is PhotoEffect {
  return effectKeys.includes(value as PhotoEffect);
}
