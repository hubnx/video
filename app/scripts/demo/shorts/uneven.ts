// Prints how many sound packets of each file aren't one AAC frame after the one before (scripts/sync-clip.ts): a film
// goes up only at 0.
import path from "node:path";
import { programName, targetOf } from "../../../electron/targets.ts";
import { appFolder } from "../../start.ts";
import { unevenSoundPackets } from "../../sync-clip.ts";

const ffprobe = path.resolve(appFolder, "..", "local", "ffmpeg-for-app", targetOf(process.platform, process.arch), programName(process.platform, "ffprobe"));
let bad = 0;
for (const file of process.argv.slice(2)) {
  const uneven = unevenSoundPackets(ffprobe, path.resolve(file));
  console.log(`${uneven} uneven sound packets: ${file}`);
  bad += uneven;
}
process.exit(bad ? 1 : 0);
