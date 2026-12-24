// What the shell the Hub Nexus apps share (@hubnx/phone) needs to make the iPhone, iPad and Android apps from the page in
// phone/: `pnpm exec phone check`, `ios` and `android` (docs/design/phone-1.0.md).
import type { PhoneApp } from "@hubnx/phone/settings";
import { VERSION } from "./phone/version.ts";

const app: PhoneApp = {
  slug: "video",
  name: "hubnx Video",
  version: VERSION,
  web: { command: "pnpm build:phone", folder: "dist/phone" },
  icon: "phone/icon.png",
  background: { light: "#ffffff", dark: "#17171b" }, // brand/colors.css › --page
  // An iPhone's pages can write sound into a film since iOS 26. Chrome 119 brought the page's newest call (Promise.withResolvers).
  oldest: { ios: "26.0", android: 29, webView: 119 },
  turns: false,
  // A chooser that takes films offers to make one, and a share sheet to keep one among the photos.
  reasons: {
    photos: "The videos you save can go straight into your photos.",
    camera: "You can film a new video here, then cut it.",
    microphone: "A video you film here keeps its sound.",
  },
  opens: ["video"],
};

export default app;
