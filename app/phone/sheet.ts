import { dialogShell } from "../src/dialog.ts";
import { element } from "../src/dom.ts";

export function button(text: string, onclick: () => void, className = "") {
  return element("button", { onclick, className }, text);
}

export function sheet(id: string, title: string) {
  const { dialog, heading } = dialogShell(id, "sheet");
  heading.textContent = title;
  const body = element("div");
  dialog.append(body);
  dialog.onclose = () => dialog.remove();
  return { dialog, body, close: () => dialog.close() };
}
