import { useEffect, useRef } from 'react';
import { Button, Icon } from './components';
import { lusterSheen, staggerIn } from '../presentation/luster';
import { actionFx } from '../ui-kit/fx';

/**
 * The Title (D-498 step N8c): the wordmark over the living scene, one flavour line and one action group on a
 * see-through glass plate. The accent is starlight; gold is only the wordmark's trim and the emblem.
 */
export function TitleScreen({ onOffline, onOnline }: {
  onOffline: () => void; onOnline: () => void;
}) {
  const controls = useRef<HTMLDivElement>(null);
  const identity = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // One finite entrance on mount (D-463); both helpers are no-ops under Reduce motion.
    const stops: Array<() => void> = [];
    if (identity.current) stops.push(staggerIn(identity.current, undefined, { stepMs: 90, durationMs: 520 }));
    if (controls.current) stops.push(staggerIn(controls.current, undefined, { stepMs: 120, durationMs: 520 }));
    if (name.current) stops.push(lusterSheen(name.current, 1400));
    return () => stops.forEach(stop => stop());
  }, []);
  return <section className="lk-title-screen" aria-label="Last Light">
    <div ref={identity} className="lk-title-identity">
      <svg className="lk-title-emblem" viewBox="0 0 40 80" aria-hidden="true"><path fill="currentColor" d="m20 0 5 29 15 11-15 11-5 29-5-29L0 40l15-11Z" /></svg>
      <h1 ref={name} className="lk-title-name" tabIndex={-1}>LAST<span>LIGHT</span></h1>
      <p className="lk-flavour lk-title-flavour">Carry a spark into the unknown.</p>
    </div>
    <div ref={controls} className="lk-panel lk-title-actions">
      <Button id="online-account-open" tone="primary" onClick={onOnline}>Sign-in / Create Account<Icon name="arrow" /></Button>
      {/* Entering the game saves nothing, so its light plays on press (D-498). */}
      <Button id="enter" onClick={event => { actionFx(event.currentTarget, { kick: .5 }); onOffline(); }}>Play Offline</Button>
    </div>
  </section>;
}
