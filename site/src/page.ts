/**
 * Every page's script: feedback links open the report pop-up over the page (@hubnx/web-parts, sent to hubnx.com's
 * report route, which knows this app as `video` from exactly https://video.hubnx.com); the feedback page holds the form
 * itself, for a link opened in a new tab; the download page marks the visitor's own system.
 */
import { FeedbackForm, renderFeedbackForm } from "@hubnx/web-parts/feedback-form";
import { openFeedbackLinksAsPopup } from "@hubnx/web-parts/feedback-link";
import { APP_NAME } from "../../app/src/shared/app-api.ts";
import { FEEDBACK } from "./feedback.ts";
import { visitorPhone, visitorTarget } from "./visitor.ts";

openFeedbackLinksAsPopup(FEEDBACK);

const holder = document.querySelector<HTMLElement>('[data-feedback="form"]');
const done = document.querySelector<HTMLElement>('[data-feedback="done"]');
if (holder && done) {
  holder.innerHTML = renderFeedbackForm("feedback");
  new FeedbackForm(holder, {
    app: FEEDBACK,
    about: () => APP_NAME,
    picture: async () => undefined, // a picture of this page would show only the form
    sent: () => {
      holder.hidden = true;
      done.hidden = false;
    },
  });
}

// Only a known computer gets its installer directly. Phones go to the phone page where the site offers it.
const target = await visitorTarget();
if (target) {
  const tag = document.querySelector<HTMLElement>(`.download[data-target="${target}"] .yours`);
  if (tag) tag.hidden = false;
}

const phone = visitorPhone();
if (phone) {
  document.querySelector("[data-on-computer]")?.remove();
  if (phone === "android") {
    const card = document.querySelector("[data-android]");
    card?.parentElement?.prepend(card);
  }
}

const hero = document.querySelector<HTMLAnchorElement>("[data-download]");
if (hero) {
  const link = phone && document.querySelector<HTMLAnchorElement>(`[data-phones~="${phone}"]`);
  const file = target && (JSON.parse(hero.dataset.download!) as Record<string, { href: string; label: string }>)[target];
  const offer = link ? { href: link.href, label: "Get the phone app" } : file;
  if (offer) {
    hero.href = offer.href;
    hero.textContent = offer.label;
    if (file) hero.setAttribute("download", "");
    document.querySelector<HTMLElement>("[data-download-systems]")!.hidden = true;
    document.querySelector<HTMLElement>("[data-download-others]")!.hidden = false;
  }
}
