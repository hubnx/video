import { globSync, readFileSync } from "node:fs";
import { type ESTree, parseSync, Visitor } from "vite";
import { expect, test } from "vitest";
import { cleanUpWithOrWithoutPauses, cleanUpWithPauses } from "../scripts/cleanup-labels.ts";
import { words } from "../src/words.ts";

const byText = ["getByLabel", "getByText", "getByPlaceholder", "getByTitle"];

function typedLabels(file: string, source: string): string[] {
  const { program, errors, comments } = parseSync(file, source, { preserveParens: false });
  expect(errors, file).toEqual([]);
  const lineAt = (offset: number) => source.slice(0, offset).split("\n").length;
  const exceptions = comments.filter((comment) => comment.type === "Line" && comment.value.startsWith(" not the app's words:"))
    .map((comment) => lineAt(comment.start));
  const found: string[] = [];

  function check(label: ESTree.Node | undefined) {
    const stringLiteral = label?.type === "Literal" && typeof label.value === "string";
    if (!stringLiteral && label?.type !== "TemplateLiteral") return;
    const line = lineAt(label.start);
    if (!exceptions.includes(line)) found.push(`${file}:${line} ${source.slice(label.start, label.end)}`);
  }

  new Visitor({
    CallExpression({ callee, arguments: args }) {
      if (callee.type !== "MemberExpression" || callee.property.type !== "Identifier") return;
      const method = callee.property.name;
      if (byText.includes(method)) check(args[0]);
      const options = args[1];
      if (method !== "getByRole" || options?.type !== "ObjectExpression") return;
      for (const property of options.properties) {
        if (property.type !== "Property") continue;
        const key = property.key;
        if ((key.type === "Identifier" && key.name === "name") || (key.type === "Literal" && key.value === "name")) {
          check(property.value);
        }
      }
    },
  }).visit(program);
  return found;
}

test("checks find controls by the window's words", () => {
  const files = globSync("scripts/check-*.ts");
  expect(files.length).toBeGreaterThan(0);
  expect(files.flatMap((file) => typedLabels(file, readFileSync(file, "utf8")))).toEqual([]);
});

test("only the line that explains a label from outside the app is exempt", () => {
  const source = [
    'page.getByText("clip.mp4"); // not the app\'s words: chosen file',
    'page.getByRole("button", { exact: true,',
    '  name: "Play" });',
    'page.getByLabel("Label").getByTitle("Title");',
    'page.getByPlaceholder("Search");',
    'page.getByText("Ready");',
  ].join("\n");
  expect(typedLabels("example.ts", source).sort()).toEqual([
    'example.ts:3 "Play"', 'example.ts:4 "Label"', 'example.ts:4 "Title"', 'example.ts:5 "Search"', 'example.ts:6 "Ready"',
  ]);
});

test("the cleanup labels distinguish a proposed cut from a transcript with no pauses", () => {
  for (const label of [cleanUpWithPauses, cleanUpWithOrWithoutPauses]) {
    for (const count of [1, 2, 123]) expect(words.cleanup.cleanUp(count)).toMatch(label);
    expect(words.cleanup.putBackAll).not.toMatch(label);
  }
  expect(words.cleanup.noPauses).not.toMatch(cleanUpWithPauses);
  expect(words.cleanup.noPauses).toMatch(cleanUpWithOrWithoutPauses);
});
