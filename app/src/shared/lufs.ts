/** Integrated loudness (ITU-R BS.1770) for comparing stretches of speech and music at their own sample rates. */

const ABSOLUTE_GATE = -70;
const STEPS_PER_BLOCK = 4;

// Both K-weighting stages use libebur128's frequency and Q values (ebur128_init_filter).
function denominator(sampleRate: number, frequency: number, q: number) {
  const k = Math.tan(Math.PI * frequency / sampleRate);
  const a0 = 1 + k / q + k * k;
  return { k, a0, a1: 2 * (k * k - 1) / a0, a2: (1 - k / q + k * k) / a0 };
}

function highShelf(sampleRate: number) {
  const q = 0.7071752369554196;
  const { k, a0, a1, a2 } = denominator(sampleRate, 1681.974450955533, q);
  const vh = 10 ** (3.999843853973347 / 20);
  const vb = vh ** 0.4996667741545416;
  return {
    b0: (vh + vb * k / q + k * k) / a0,
    b1: 2 * (k * k - vh) / a0,
    b2: (vh - vb * k / q + k * k) / a0,
    a1, a2,
  };
}

function highPass(sampleRate: number) {
  const { a1, a2 } = denominator(sampleRate, 38.13547087602444, 0.5003270373238773);
  return { a1, a2 };
}

function addWeightedEnergy(channels: readonly Float32Array[], sampleRate: number, stepSize: number, steps: Float64Array): void {
  const shelf = highShelf(sampleRate);
  const pass = highPass(sampleRate);
  for (const channel of channels) {
    // Direct form I. The shelf's last two outputs are also the high-pass filter's last two inputs.
    // History belongs to one channel and runs continuously across step boundaries.
    let input1 = 0, input2 = 0;
    let shelf1 = 0, shelf2 = 0;
    let weighted1 = 0, weighted2 = 0;
    let at = 0;
    for (let step = 0; step < steps.length; step++) {
      let sum = 0;
      const end = at + stepSize;
      while (at < end) {
        const input = channel[at++]!;
        const boosted = shelf.b0 * input + shelf.b1 * input1 + shelf.b2 * input2 - shelf.a1 * shelf1 - shelf.a2 * shelf2;
        // The high-pass numerator is [1, -2, 1], unscaled.
        const weighted = boosted - 2 * shelf1 + shelf2 - pass.a1 * weighted1 - pass.a2 * weighted2;
        sum += weighted * weighted;
        input2 = input1;
        input1 = input;
        shelf2 = shelf1;
        shelf1 = boosted;
        weighted2 = weighted1;
        weighted1 = weighted;
      }
      steps[step] = steps[step]! + sum;
    }
  }
}

function lufs(meanSquare: number): number {
  return -0.691 + 10 * Math.log10(meanSquare);
}

function gatedLoudness(blocks: Float64Array, threshold: number): number | null {
  let total = 0;
  let count = 0;
  for (const block of blocks) {
    if (lufs(block) > threshold) {
      total += block;
      count++;
    }
  }
  return count === 0 ? null : lufs(total / count);
}

/** One or two channels of samples in [-1, 1]. Returns null if no whole 400 ms block clears the gates. */
export function integratedLufs(channels: readonly Float32Array[], sampleRate: number): number | null {
  if (channels.length !== 1 && channels.length !== 2) throw new Error("LUFS_CHANNEL_COUNT");
  const length = channels[0]!.length;
  if (channels.some((channel) => channel.length !== length)) throw new Error("LUFS_CHANNEL_LENGTH");

  const stepSize = Math.round(0.1 * sampleRate);
  const stepCount = Math.floor(length / stepSize);
  if (stepCount < STEPS_PER_BLOCK) return null;

  // Overlapping blocks share steps. Keep only their energies, so even an hour needs no copy of the audio.
  const steps = new Float64Array(stepCount);
  addWeightedEnergy(channels, sampleRate, stepSize, steps);

  const blocks = new Float64Array(stepCount - STEPS_PER_BLOCK + 1);
  const blockSize = STEPS_PER_BLOCK * stepSize;
  for (let start = 0; start < blocks.length; start++) {
    let sum = 0;
    for (let offset = 0; offset < STEPS_PER_BLOCK; offset++) sum += steps[start + offset]!;
    blocks[start] = sum / blockSize;
  }

  const first = gatedLoudness(blocks, ABSOLUTE_GATE);
  return first === null ? null : gatedLoudness(blocks, Math.max(ABSOLUTE_GATE, first - 10));
}

export function gainToReach(measuredLufs: number, targetLufs: number): number {
  return 10 ** ((targetLufs - measuredLufs) / 20);
}
