/** Points of the eight-point star, for SVG polygons outside the canvas. */
export function starPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const q = (i % 2 ? 0.7654 : 1) * r;
    const a = (i * Math.PI) / 8;
    return `${(cx + Math.cos(a) * q).toFixed(2)},${(cy + Math.sin(a) * q).toFixed(2)}`;
  }).join(' ');
}
