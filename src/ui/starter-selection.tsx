import { useEffect, useRef, useState } from 'react';
import { availableStarters, type StarterId } from '../content/starters';
import { characterName } from '../content/character-art';
import { portraitAttributes, characterFacing } from '../presentation/portrait';
import { characterRating } from '../presentation/character-rating';
import { elementalReveal } from '../presentation/reveal';
import { lusterSheen, staggerIn } from '../presentation/luster';
import { Button, Icon } from './components';

type OpeningStarterId = (typeof availableStarters)[number]['id'];

/**
 * Starter selection on the kit (D-498 step N8c): one screen, three large art cards and one detail panel with
 * the Begin action. The picked starter's element lights its card and panel; the caller moves the living scene
 * to that element (D-498, the scene follows the selected item).
 */
export function StarterSelection({ initialSelected, onSelect, onBegin, onPlayerInfo }: {
  initialSelected?: StarterId;
  onSelect: (id: OpeningStarterId) => void;
  onBegin: () => Promise<void>;
  /** Omitted for signed-in online accounts, whose save data is managed by the server. */
  onPlayerInfo?: () => void;
}) {
  const [selected, setSelected] = useState(() => availableStarters.find(starter => starter.id === initialSelected));
  const [busy, setBusy] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);

  // Cards cascade in once on mount (D-463); a no-op under Reduce motion.
  useEffect(() => (grid.current ? staggerIn(grid.current, '.lk-starter-card', { stepMs: 90, durationMs: 460 }) : undefined), []);
  // One sheen over the detail panel when the player picks a starter (never on restore, busy or failure).
  useEffect(() => (revealed && detail.current ? lusterSheen(detail.current, 900) : undefined), [revealed, selected?.id]);

  return <section className="lk-screen lk-starter" data-menu-screen="selection" aria-busy={busy}>
    <header className="lk-screen-head">
      <div className="lk-screen-heading"><h1 className="lk-title" tabIndex={-1}>Choose your Element-Bearer</h1>
        <p className="lk-flavour">Your choice becomes your squad leader.</p></div>
      {onPlayerInfo && <div className="lk-screen-actions"><Button onClick={onPlayerInfo} disabled={busy}>Player info</Button></div>}
    </header>
    <div className="lk-screen-body">
      <div className="lk-starter-layout">
        <div className="lk-starter-choices">
          <div ref={grid} className="lk-starter-grid" role="group" aria-label="Starter Element-Bearers">
            {availableStarters.map(starter => {
              const active = selected?.id === starter.id;
              const facing = characterFacing(starter.id);
              return <button key={starter.id} type="button" className="lk-card lk-starter-card" data-starter={starter.id} data-art=""
                data-accent={starter.elementId} data-state={active ? 'selected' : 'actionable'}
                aria-pressed={active} disabled={busy}
                onClick={() => {
                  if (active) return;
                  onSelect(starter.id);
                  setSelected(starter);
                  setRevealed(true);
                }}>
                <span className="lk-starter-portrait">
                  <span className="character-idle" data-character={starter.id}>
                    <img {...portraitAttributes(starter)} data-facing={facing.facing} data-mirrored={facing.mirrored}
                      draggable={false} width={960} height={960} />
                  </span>
                  {active && revealed && <span className="reveal-slot" dangerouslySetInnerHTML={{ __html: elementalReveal(starter) }} />}
                </span>
                <strong className="lk-card-title">{characterName(starter.id)}</strong>
                <span className="lk-starter-line">{starter.element} · {starter.role}</span>
              </button>;
            })}
          </div>
        </div>
        <aside ref={detail} className="lk-panel lk-starter-detail" data-accent={selected?.elementId}>
          <div className="lk-starter-summary" aria-live="polite" aria-atomic="true">
            <p className="lk-eyebrow">{selected ? `${selected.element} · ${selected.role}` : 'Your first light'}</p>
            <h2 className="lk-starter-name">{selected ? characterName(selected.id) : 'Select a starter'}</h2>
            <p className="lk-copy">{selected ? selected.title : 'Choose Infernis, Tizu, or Flora to see their story.'}</p>
          </div>
          <div className="lk-starter-facts">
            <span className="lk-starter-rating" dangerouslySetInnerHTML={{ __html: characterRating('ember') }} />
            {selected && <span className="lk-starter-weapon">{selected.weapon}</span>}
            <span className="lk-muted">Starts at Lv.0</span>
          </div>
          <Button id="begin" tone="primary" disabled={!selected || busy} onClick={async () => {
            if (!selected || busy) return;
            setBusy(true);
            try { await onBegin(); }
            finally { setBusy(false); }
          }}>{busy ? 'Beginning journey…' : 'Begin your journey'}<Icon name="arrow" /></Button>
          {selected && <details className="lk-starter-story" key={selected.id}>
            <summary>Read {selected.name}&apos;s story</summary>
            <p>{selected.lore.awakening}</p>
            <p className="lk-eyebrow">{selected.lore.origin}</p>
            <p>{selected.lore.story}</p>
            <blockquote>“{selected.lore.vow}”</blockquote>
          </details>}
        </aside>
      </div>
    </div>
  </section>;
}
