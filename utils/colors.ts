/** Only #rgb and #rrggbb get through */
export const hex = (color?: string) => (color && /^#([\da-f]{3}|[\da-f]{6})$/i.test(color) ? color : undefined);

/** The ink of the site or white, whichever reads better on the color (WCAG contrast) */
export function readableOn(color?: string) {
  if (!hex(color)) return undefined;
  const full = color!.length === 4 ? color!.replace(/[\da-f]/gi, "$&$&") : color!;
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(full.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const INK = 0.0117; // luminance of #171b38
  return (light + 0.05) / (INK + 0.05) > 1.05 / (light + 0.05) ? "#171b38" : "#ffffff";
}
