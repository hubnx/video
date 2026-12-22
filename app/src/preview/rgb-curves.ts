/** Both levels are integers from 0 through 255. */
export interface CurvePoint {
  readonly input: number;
  readonly output: number;
}

export interface RgbCurves {
  readonly red: readonly CurvePoint[];
  readonly green: readonly CurvePoint[];
  readonly blue: readonly CurvePoint[];
}

/** Build once per adjustment so every frame can reuse the same three tables. */
export function rgbCurveTables(curves: RgbCurves) {
  return {
    red: channelTable(curves.red),
    green: channelTable(curves.green),
    blue: channelTable(curves.blue),
  };
}

function channelTable(points: readonly CurvePoint[]): Uint8Array {
  const outputs = new Map([[0, 0], [255, 255]]);
  for (const { input, output } of points) outputs.set(input, output);
  const ordered = [...outputs].sort(([a], [b]) => a - b);

  const table = new Uint8Array(256);
  table[0] = outputs.get(0)!;
  for (let index = 1; index < ordered.length; index++) {
    const [left, start] = ordered[index - 1]!;
    const [right, end] = ordered[index]!;
    for (let input = left + 1; input < right; input++) {
      table[input] = Math.round(start + (end - start) * (input - left) / (right - left));
    }
    table[right] = end;
  }
  return table;
}
