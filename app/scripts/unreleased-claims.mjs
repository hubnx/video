#!/usr/bin/env node
/**
 * Fails when a page, guide, post or store listing names a feature the released download doesn't have yet, unless the
 * sentence, or the heading it sits under, names the version the feature arrives in.
 *
 * Why: an app built on the web first and released as a desktop or phone app later can have a feature on its site that
 * the download lacks. hubnx's answer page of 2026-12-10 told readers hubnx Write takes =SUM formulas, which were on
 * hubnx.com but reach the app only in 0.3.0, while the download was 0.2.2 (docs/brand.md › Words promise only what's
 * released).
 *
 * It also fails, always and whatever the list, on a sentence crediting an AI tool for building the product (docs/brand.md
 * › Words never credit AI for building the app, 2026-12-15). Where a community's template requires an AI line, the
 * fewest words naming no tool pass ("AI coding tools, every change reviewed by me").
 *
 * Usage: node check.mjs --later <list> --released <version|none> <file or folder>...
 * The list has one feature a line: its version, then the phrases that name it, split by "|" (`0.3.0 | =SUM | formulas`);
 * "#" starts a comment. An entry at or below --released stops counting, and the run says it can come off the list.
 */
import {readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';

const TEXT = /\.(md|mdx|html|htm|txt|json|ya?ml)$/;
const SKIPPED_FOLDERS = new Set(['node_modules', 'dist', 'build', '.git']);
const HEADING = /^\s*(?:#{1,6}\s|<h[1-6][\s>])/i;
// A sentence ends at . ! or ? before a space, at a blank line, or where a list item or table row starts.
const SENTENCE_END = /(?<=[.!?])\s+|\n[ \t]*\n\s*|\n(?=[ \t]*(?:[-*+]\s|\d+[.)]\s|\|))/g;

/** The list's entries: {version, phrases, line}. */
export function parseLater(text) {
  const entries = [];
  text.split('\n').forEach((raw, index) => {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) return;
    const [version, ...phrases] = line.split('|').map((part) => part.trim());
    if (!/^v?\d+(\.\d+)*$/.test(version) || phrases.length === 0 || phrases.some((phrase) => !phrase)) {
      throw new Error(`later list line ${index + 1}: expected "<version> | <phrase> | <phrase>…", got "${raw}"`);
    }
    entries.push({version: version.replace(/^v/, ''), phrases, line: index + 1});
  });
  return entries;
}

/** Numeric dot comparison; anything after "-" or "+" (a pre-release or build tag) is ignored. */
export function compareVersions(a, b) {
  const parts = (version) => version.replace(/^v/, '').split(/[-+]/)[0].split('.').map(Number);
  const [left, right] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference !== 0) return Math.sign(difference);
  }
  return 0;
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A phrase matches whole words where it starts or ends with a letter or digit, so "sum" never matches "summary". */
function phrasePattern(phrase) {
  const before = /^\w/.test(phrase) ? '(?<!\\w)' : '';
  const after = /\w$/.test(phrase) ? '(?!\\w)' : '';
  return new RegExp(before + escape(phrase) + after, 'i');
}

/** "0.3.0" or "v0.3.0", never inside a longer number such as 0.3.01 or 10.3.0. */
const versionPattern = (version) => new RegExp(`(?<![\\w.])v?${escape(version)}(?![\\w]|\\.\\d)`, 'i');

/** Each sentence of the text with the line it starts on and the heading above it. */
export function sentences(text) {
  const found = [];
  let heading = '';
  let block = [];
  let blockStart = 1;
  const flush = () => {
    const joined = block.join('\n');
    let start = 0;
    const take = (end, next) => {
      const piece = joined.slice(start, end);
      const lead = piece.search(/\S/);
      if (lead !== -1) {
        const line = blockStart + (joined.slice(0, start + lead).match(/\n/g)?.length ?? 0);
        found.push({text: piece.trim(), line, heading});
      }
      start = next;
    };
    for (const match of joined.matchAll(SENTENCE_END)) take(match.index, match.index + match[0].length);
    take(joined.length, joined.length);
    block = [];
  };
  text.split('\n').forEach((line, index) => {
    if (HEADING.test(line)) {
      flush();
      heading = line;
      found.push({text: line.trim(), line: index + 1, heading: line});
      blockStart = index + 2;
      return;
    }
    if (block.length === 0) blockStart = index + 1;
    block.push(line);
  });
  flush();
  return found;
}

/** Every sentence naming a feature still to come without the version it arrives in. */
export function claims(text, entries) {
  const found = [];
  for (const sentence of sentences(text)) {
    for (const entry of entries) {
      const phrase = entry.phrases.find((candidate) => phrasePattern(candidate).test(sentence.text));
      if (!phrase) continue;
      const version = versionPattern(entry.version);
      if (!version.test(sentence.text) && !version.test(sentence.heading)) found.push({line: sentence.line, phrase, version: entry.version, text: sentence.text});
    }
  }
  return found;
}

const TOOL = String.raw`(?:claude(?: code)?|anthropic(?:'s ai)?|chatgpt|openai|copilot|cursor|gemini|an? ai\b|ai\b|ai coding tools?|llms?)`;
const AI_CREDIT = [
  // "I built it with Claude", "hubnx Agent was written using AI", "made with the help of ChatGPT"
  new RegExp(String.raw`\b(?:i|we|it|this(?: app)?|hubnx \w+)(?:'s| was| is| has been)? (?:\w+ ){0,2}(?:built|written|coded|developed|made|created)(?: \w+){0,3} (?:with|using|by) (?:the help of |help from )?` + TOOL, 'i'),
  // "Built with Claude Code." as a sentence or a badge, with no subject
  // ("Made with AI" alone passes: a music or picture app's heading says what its models make, 12-15)
  new RegExp(String.raw`^(?:\W*)(?:(?:built|written|coded|developed) (?:\w+ ){0,2}(?:with|using|by) (?:the help of |help from )?` + TOOL
    + String.raw`|(?:made|created) (?:with|using|by) (?:the help of |help from )?(?:claude|anthropic|chatgpt|openai|copilot|cursor|gemini|ai coding))`, 'i'),
  // "Claude, Anthropic's AI, which wrote most of the code", "ChatGPT built it"
  new RegExp(String.raw`\b(?:claude|anthropic's ai|chatgpt|copilot|cursor)\b[^.]{0,40}\b(?:wrote|built|coded|generated)\b`, 'i'),
];

/** Every sentence crediting an AI tool for building the product. */
export function aiCredits(text) {
  // Paths and link targets don't count, so a link to a docs folder named after a tool passes. Tags go first, or the
  // path rule would take a sentence's last word along with its closing tag (2026-12-15).
  const words = (sentence) => sentence.replace(/<[^>]+>/g, ' ').replace(/\]\([^)]*\)/g, ']').replace(/\S*\/\S*/g, ' ').replace(/\s+/g, ' ');
  return sentences(text).filter((sentence) => AI_CREDIT.some((pattern) => pattern.test(words(sentence.text))));
}

export function textFiles(target) {
  const absolute = path.resolve(target);
  if (!statSync(absolute).isDirectory()) return [absolute];
  const files = [];
  for (const name of readdirSync(absolute)) {
    if (SKIPPED_FOLDERS.has(name)) continue;
    const full = path.join(absolute, name);
    if (statSync(full).isDirectory()) files.push(...textFiles(full));
    else if (TEXT.test(name)) files.push(full);
  }
  return files;
}

function main(argv) {
  const option = (name) => {
    const index = argv.indexOf(name);
    if (index === -1 || !argv[index + 1]) return null;
    const [value] = argv.splice(index, 2).slice(1);
    return value;
  };
  const laterFile = option('--later');
  const released = option('--released');
  if (!laterFile || !released || argv.length === 0) {
    console.error('usage: node check.mjs --later <list> --released <version|none> <file or folder>...');
    return 2;
  }
  const entries = parseLater(readFileSync(laterFile, 'utf8'));
  const counting = entries.filter((entry) => released === 'none' || compareVersions(entry.version, released) > 0);
  for (const entry of entries.filter((entry) => !counting.includes(entry))) {
    console.log(`LATER_RELEASED ${laterFile}:${entry.line} ${entry.version} is released (${released}): the line can come off the list`);
  }
  let count = 0;
  for (const file of argv.flatMap(textFiles)) {
    const text = readFileSync(file, 'utf8');
    for (const credit of aiCredits(text)) {
      count++;
      console.log(`AI_CREDIT ${path.relative(process.cwd(), file)}:${credit.line} credits an AI tool for building it; drop it, or where a community requires an AI line, give the fewest words without naming the tool: ${credit.text.replace(/\s+/g, ' ').slice(0, 140)}`);
    }
    for (const claim of claims(text, counting)) {
      count++;
      const quoted = claim.text.replace(/\s+/g, ' ').slice(0, 140);
      console.log(`UNRELEASED_CLAIM ${path.relative(process.cwd(), file)}:${claim.line} names "${claim.phrase}", which arrives in ${claim.version} (released: ${released}); name the version in the sentence or its heading: ${quoted}`);
    }
  }
  if (count > 0) console.log(`${count} sentence(s) promise what the released version lacks or credit AI for building it`);
  return count > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exitCode = main(process.argv.slice(2));
