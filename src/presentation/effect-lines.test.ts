// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { conduits, conduitEffect, conduitUpgradeCap } from '../content/conduits';
import { radiantConduitEffectLines } from '../content/conduit-effect-text';
import { masterConduits } from '../content/master-conduits';
import { conduitEffectLines, effectLines, effectLinesHtml, effectLinesText, masterEffectLines, splitEffectLine, unsplitEffectLine } from './effect-lines';
import { radiantMasterEffect, radiantMasterEffectLines } from './master-text';

const rebuilt = (lines: ReturnType<typeof effectLines>) => lines.map(unsplitEffectLine).join(' ');

describe('labelled effect lines (D-501)', () => {
  it('rebuilds every Conduit effect at every upgrade level exactly (no rewording)', () => {
    for (const conduit of conduits) for (let level = 0; level <= conduitUpgradeCap; level += 1) {
      expect(rebuilt(conduitEffectLines(conduit.id, level)), `${conduit.id} +${level}`).toBe(conduitEffect(conduit, level));
    }
  });

  it('rebuilds every Master effect exactly, attunement first', () => {
    for (const master of masterConduits) {
      expect(radiantMasterEffectLines(master.id).join(' ')).toBe(radiantMasterEffect(master.id));
      expect(rebuilt(masterEffectLines(master.id)), master.id).toBe(radiantMasterEffect(master.id));
    }
  });

  it('labels a leading condition and capitalises the effect at the cut', () => {
    const line = splitEffectLine('While this bearer lives, every squad member has 8% more Defense (each living wearer adds its own).');
    expect(line).toMatchObject({ kind: 'lead', when: 'While this bearer lives', text: 'every squad member has 8% more Defense (each living wearer adds its own).' });
    expect(effectLinesHtml([line])).toContain('<dd class="lk-effect-text">Every squad member has <strong class="lk-num">8%</strong> more Defense');
  });

  it('labels a trailing condition only when it is the end of a simple sentence', () => {
    expect(splitEffectLine('Skills and Convergent Light gain 20% Skill Power against an enemy Weakened by another ally.'))
      .toMatchObject({ kind: 'trail', when: 'against an enemy Weakened by another ally', text: 'Skills and Convergent Light gain 20% Skill Power.' });
    expect(splitEffectLine('Each enemy attack aimed at this bearer while it taunts grants each other living ally 4 Luminosity, rounded once.').when).toBeNull();
  });

  it('shows Living Worldwall Atlas as labelled lines', () => {
    const lines = masterEffectLines('master-bruno-1');
    expect(lines[0]).toMatchObject({ kind: 'attunement', when: 'Aegis attunement' });
    expect(lines.find(line => line.when === 'while his Cover is active on an ally')?.text)
      .toBe('Bruno has Defense Up +40% (strongest Defense Up applies, up to 100%).');
    expect(lines.find(line => line.when === 'When Bruno takes damage redirected by Cover')?.text)
      .toBe('the protected ally gains 30% Skill Power on their next skill or Convergent Light (next-action bonus).');
    const html = effectLinesHtml(lines);
    expect(html).toContain('<dt class="lk-effect-when">While his Cover is active on an ally</dt>');
    expect(html).toContain('<dt class="lk-effect-when">Always</dt>');
  });

  it('keeps follow-up sentences and merges clauses the content splits mid-sentence', () => {
    const line = splitEffectLine('When a Normal Attack hits Health or a Shield, each other living ally gains 10 Luminosity. Any fraction is rounded once.');
    expect(line.notes).toEqual(['Any fraction is rounded once.']);
    expect(effectLines(['Gain 5 Luminosity, rounded once,', 'and heal 18% of her maximum Health.'])).toHaveLength(1);
    expect(effectLinesHtml([line], { skipNotes: /rounded once/ })).not.toContain('Any fraction');
  });

  it('never guesses: a line with condition words but no safe cut has no heading', () => {
    const line = splitEffectLine('Each Normal Attack taunts every enemy for 1 enemy phase (the next one): their attacks aim at this bearer while they live.');
    expect(line.kind).toBe('plain');
    expect(effectLinesHtml([line])).not.toContain('lk-effect-when');
  });

  it('escapes text and emphasises only exact numbers', () => {
    const html = effectLinesHtml([splitEffectLine('Critical Rate +25 percentage points on <b>Burn</b>.')]);
    expect(html).toContain('&lt;b&gt;');
    expect(html).toContain('<strong class="lk-num">+25 percentage points</strong>');
    const lines = radiantConduitEffectLines(conduits[0].id, 0);
    expect(conduitEffectLines(conduits[0].id, 0).length).toBeLessThanOrEqual(lines.length);
  });
});

describe('effectLinesText', () => {
  it('matches the DOM text of the rendered lines', () => {
    const host = document.createElement('div');
    for (const conduit of conduits) {
      host.innerHTML = effectLinesHtml(conduitEffectLines(conduit.id, 3));
      expect(host.textContent, conduit.id).toBe(effectLinesText(conduitEffectLines(conduit.id, 3)));
    }
    for (const master of masterConduits) {
      host.innerHTML = effectLinesHtml(masterEffectLines(master.id));
      expect(host.textContent, master.id).toBe(effectLinesText(masterEffectLines(master.id)));
    }
  });
});
