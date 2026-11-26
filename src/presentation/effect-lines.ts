/*
 * Labelled effect lines (D-501, owner direction 2026-11-26: "Reformat, same rules"). Conduit and Master effects are
 * shown as one short line per effect, with its condition as a small heading ("Always", "While this bearer lives",
 * "While his Cover is active on an ally") and the numbers emphasised. Nothing is reworded: every line keeps the exact
 * rules text, only split at a condition clause and capitalised at the cut. `unsplitEffectLine` rebuilds the original
 * string, and a test proves the round trip for every Conduit at every level and every Master. A line that cannot be
 * split safely is shown whole, without a heading.
 */
import { conduitUpgradeCap, getConduit, type ConduitId } from '../content/conduits';
import { radiantConduitEffectLines } from '../content/conduit-effect-text';
import type { MasterConduitId } from '../content/master-conduits';
import { readableEffect } from './effect-copy';
import { escapeDialogText } from './game-dialog';
import { radiantMasterEffectLines } from './master-text';

export interface EffectLine {
  /** The condition clause exactly as written (lower-case for a trailing clause); null when the line has no heading. */
  when: string | null;
  /** `always` marks a line with no condition at all. */
  kind: 'lead' | 'trail' | 'always' | 'plain' | 'attunement';
  /** The effect sentence without the condition, exactly as written. */
  text: string;
  /** Further sentences of the same effect (limits, follow-ups), exactly as written. */
  notes: string[];
  /** Lead: the separator after the clause (", " or ": "). Trail: the index in `text` where " clause" was cut. */
  separator: string;
  at: number;
}

const leading = /^(?:When|Whenever|While|After|Before|If|Once per|Once,|At the start|At each new round|Above|Below|Up to \d+ times|On that|Each time|Every time)\b/;
const trailing = / (while|against|when) /g;
const conditionWords = /\b(?:when|whenever|while|after|before|if|once|until|against|(?:above|below) \d|exceed\w*|each time|every third|right after|at the start|on that|such)\b/i;
/** Shared limit wording that is not a condition ("rounded once", parenthesised caps). */
const limitWording = /\([^()]*\)|,? rounded once/g;

/** Index of the first `char` outside parentheses, or -1. */
function topLevel(text: string, chars: string): number {
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && chars.includes(char)) return index;
  }
  return -1;
}

/** Sentences of one effect string, split after a full stop outside parentheses. */
function sentences(source: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    else if (char === '.' && depth === 0 && source[index + 1] === ' ' && /[A-Z0-9+]/.test(source[index + 2] ?? '')) {
      out.push(source.slice(start, index + 1));
      start = index + 2;
      index += 1;
    }
  }
  out.push(source.slice(start));
  return out;
}

/** Splits one exact effect string into its condition heading, effect sentence and follow-up sentences. */
export function splitEffectLine(source: string): EffectLine {
  const [main, ...notes] = sentences(source);
  const plain: EffectLine = { when: null, kind: 'plain', text: main, notes, separator: '', at: 0 };
  const attunement = /^(\w+ attunement)\. /.exec(source);
  if (attunement && notes.length) return { when: attunement[1], kind: 'attunement', text: notes.join(' '), notes: [], separator: '. ', at: 0 };
  if (leading.test(main)) {
    const cut = topLevel(main, ',:');
    const rest = cut < 0 ? '' : main.slice(cut + 2);
    if (cut > 0 && main[cut + 1] === ' ' && rest.length > 0 && cut <= 110) {
      return { when: main.slice(0, cut), kind: 'lead', text: rest, notes, separator: main.slice(cut, cut + 2), at: 0 };
    }
    return plain;
  }
  const matches = Array.from(main.matchAll(trailing));
  if (matches.length === 1) {
    const match = matches[0];
    const at = match.index;
    const before = main.slice(0, at);
    const after = main.slice(at + 1);
    // The clause runs to the end of the sentence, or to a closing parenthetical, and holds no other clause.
    const end = /^([^,;:()]+?)( \([^()]*\))?\.$/.exec(after);
    if (end && !/[,;:]/.test(before) && before.length > 0) {
      return { when: end[1], kind: 'trail', text: `${before}${end[2] ?? ''}.`, notes, separator: '', at };
    }
  }
  if (!conditionWords.test(main.replace(limitWording, '')) && !/^(?:Each|Every|Up to)\b/.test(main)) return { ...plain, kind: 'always' };
  return plain;
}

/** Rebuilds the exact original string from a split line (the proof that nothing is reworded). */
export function unsplitEffectLine(line: EffectLine): string {
  const main = line.kind === 'lead' ? `${line.when}${line.separator}${line.text}`
    : line.kind === 'trail' ? `${line.text.slice(0, line.at)} ${line.when}${line.text.slice(line.at)}`
      : line.kind === 'attunement' ? `${line.when}${line.separator}${line.text}` : line.text;
  return [main, ...line.notes].join(' ');
}

/** Joins effect strings that the content splits mid-sentence (one ends with a comma or the next starts in lower case). */
function merged(sources: readonly string[]): string[] {
  const out: string[] = [];
  for (const source of sources) {
    const last = out.length - 1;
    if (last >= 0 && (out[last].endsWith(',') || /^[a-z]/.test(source))) out[last] = `${out[last]} ${source}`;
    else out.push(source);
  }
  return out;
}

export function effectLines(sources: readonly string[]): EffectLine[] {
  return merged(sources).map(splitEffectLine);
}

export function conduitEffectLines(id: ConduitId, level = 0): EffectLine[] {
  getConduit(id);
  if (!Number.isInteger(level) || level < 0 || level > conduitUpgradeCap) throw new Error('Invalid Conduit upgrade level.');
  return effectLines(radiantConduitEffectLines(id, level));
}

export function masterEffectLines(id: MasterConduitId): EffectLine[] {
  return effectLines(radiantMasterEffectLines(id));
}

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const numbers = /(?<![\w.])([+-]?\d+(?:\.\d+)?(?:%| percentage points\b| (?:more )?(?:Luminosity|turns?)\b))/g;

/** Escaped, readable copy with the exact numbers emphasised. */
function copy(text: string): string {
  return readableEffect(escapeDialogText(text)).replace(numbers, '<strong class="lk-num">$1</strong>');
}

/**
 * The labelled lines as kit markup. `skipNotes` drops follow-up sentences that match (for screens that already
 * state a shared rule elsewhere, such as the Conduit Store's rounding note).
 */
export function effectLinesHtml(lines: readonly EffectLine[], o: { compact?: boolean; skipNotes?: RegExp } = {}): string {
  return `<dl class="lk-effects${o.compact ? ' lk-effects-compact' : ''}">${lines.map(line => {
    const heading = line.kind === 'always' ? 'Always' : line.when ? capital(line.when) : '';
    const notes = line.notes.filter(note => !o.skipNotes?.test(note));
    return `<div class="lk-effect">${heading ? `<dt class="lk-effect-when">${escapeDialogText(heading)}</dt>` : ''}<dd class="lk-effect-text">${copy(capital(line.text))}${notes.map(note => ` <span class="lk-effect-note">${copy(note)}</span>`).join('')}</dd></div>`;
  }).join('')}</dl>`;
}

/** Exactly the text a reader sees in `effectLinesHtml` (its DOM text), for tests and plain-text checks. */
export function effectLinesText(lines: readonly EffectLine[], o: { skipNotes?: RegExp } = {}): string {
  return lines.map(line => {
    const heading = line.kind === 'always' ? 'Always' : line.when ? capital(line.when) : '';
    const notes = line.notes.filter(note => !o.skipNotes?.test(note));
    return `${heading}${readableEffect(capital(line.text))}${notes.map(note => ` ${readableEffect(note)}`).join('')}`;
  }).join('');
}

/** Convenience: a Conduit's labelled effect at an upgrade level. */
export function conduitEffectHtml(id: ConduitId, level = 0, o: { compact?: boolean; skipNotes?: RegExp } = {}): string {
  return effectLinesHtml(conduitEffectLines(id, level), o);
}
/** Convenience: a Master's labelled effect (attunement first). */
export function masterEffectHtml(id: MasterConduitId, o: { compact?: boolean } = {}): string {
  return effectLinesHtml(masterEffectLines(id), o);
}
