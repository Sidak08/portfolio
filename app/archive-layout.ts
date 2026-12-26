export type Shape =
  "full" | "portrait" | "landscape" | "half" | "compact" | "panorama";

// Each band fills twelve columns in DOM order. A portrait occupies two
// rows beside two landscapes. Reserve two pairs when a triple would strand one.
export function archiveShapes(count: number): Shape[] {
  if (count === 1) return ["full"];
  const shapes: Shape[] = [];
  let flipped = false;
  while (count >= 3 && count !== 4) {
    if (flipped) shapes.push("landscape", "portrait", "landscape");
    else shapes.push("portrait", "landscape", "landscape");
    count -= 3;
    flipped = !flipped;
    if (count === 5 || count >= 7) {
      shapes.push("half", "half");
      count -= 2;
    }
  }
  if (count === 4) shapes.push("panorama", "compact", "compact", "panorama");
  if (count === 2) shapes.push("half", "half");
  return shapes;
}
