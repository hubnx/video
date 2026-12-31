/**
 * What a link to a page shows where it's shared (YouTube descriptions, Reddit, X, iMessage, Slack): the page's own
 * title and description, its canonical address, and a picture of the app. Without a picture those places show a bare
 * line. The picture is the home page's, cut to the 1200 × 630 that link previews use (app/scripts/demo/hero.ts makes
 * both); the phone app's page has its own.
 */
export const SHARE_PICTURE = {
  path: "/screens/share.png",
  width: 1200,
  height: 630,
  alt: "%APP_NAME% with a talk open: captions on the picture, the transcript with its long pauses cut, and the timeline showing each cut",
};

export const PHONE_PICTURE: typeof SHARE_PICTURE = {
  path: "/screens/share-phone.jpg",
  width: 1200,
  height: 630,
  alt: "One talk twice: wide, with a note that 8 pauses were cut, and then upright, with the person filling the picture",
};

const attribute = (value: string) => value.replace(/&(?!(?:[a-z]+|#\d+);)/g, "&amp;").replace(/"/g, "&quot;");

/** The share tags for `html`, read from its own `<title>`, description and canonical link; a page without a title or
 * description fails the build rather than going out with a blank card. */
export function renderShareTags(html: string, siteUrl: string): string {
  const title = /<title>([^<]+)<\/title>/.exec(html)?.[1]?.trim();
  const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1];
  if (!title || !description) throw new Error("<!--share--> needs the page's <title> and <meta name=\"description\">");
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  const picture = canonical?.endsWith("/app/") ? PHONE_PICTURE : SHARE_PICTURE;
  return [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="%APP_NAME%" />`,
    `<meta property="og:title" content="${attribute(title)}" />`,
    `<meta property="og:description" content="${description}" />`,
    ...(canonical ? [`<meta property="og:url" content="${canonical}" />`] : []),
    `<meta property="og:image" content="${siteUrl}${picture.path}" />`,
    `<meta property="og:image:width" content="${picture.width}" />`,
    `<meta property="og:image:height" content="${picture.height}" />`,
    `<meta property="og:image:alt" content="${picture.alt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
}
