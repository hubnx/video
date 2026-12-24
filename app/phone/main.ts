/** The phone version's page: it starts the editor (docs/design/phone-1.0.md). */
import { required } from "../src/dom.ts";
import { words } from "./words.ts";

required("#app").textContent = words.opening;
