import { useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { masterConduits as allMasters, masterChest, type MasterConduitId } from '../content/master-conduits';
import { characterReleased } from '../content/release-visibility';
const masterConduits = allMasters.filter(master => characterReleased(master.character));
import { starters, getStarter, type StarterId } from '../content/starters';
import type { Account } from '../game/account';
import { Button, Dialog, DialogActions, Status } from './components';
import { masterArtUrl } from '../presentation/master-conduits';
import { readableEffect } from '../presentation/effect-copy';
import { radiantMasterEffect } from '../presentation/master-text';
import { getElement } from '../content/activities';
import { elementAccents } from '../content/dungeon-art';
import '../presentation/conduit-element.css';
import { rarityFeedback } from '../presentation/rarity-feedback';
const masterCharacters = starters.filter(starter => masterConduits.some(entry => entry.character === starter.id));

export function MasterChoiceDialog({ account, onChoose, onClose }: {
  account: Account; onChoose: (ids: MasterConduitId[]) => void; onClose: () => void;
}) {
  const [character, setCharacter] = useState<StarterId>(masterCharacters[0].id);
  const [selected, setSelected] = useState<MasterConduitId[]>([]);
  const availableChests = account.masterChests ?? 0;
  const unownedCount = masterConduits.filter(entry => !account.masterConduits?.[entry.id]).length;
  const maximum = Math.min(availableChests, unownedCount);
  const entries = masterConduits.filter(entry => selected.includes(entry.id));
  const emptyStatus = availableChests < 1 ? 'No Machine’s Master Chest is available.'
    : unownedCount < 1 ? 'All Masters are already owned; no chest will be spent.'
      : 'Select at least one unowned Master. No chest is spent until you confirm.';
  const element = getStarter(character).elementId;
  const elementStyle: CSSProperties & { '--conduit-element-accent': string } = {
    '--conduit-element-accent': elementAccents[element],
  };
  return <Dialog id="master-choice" title={masterChest.name} size="lg"
    subtitle={`Owned ${availableChests} · Select up to ${maximum} unowned Masters across any Element-Bearer.`} onClose={onClose}>
    <div className="lk-master-layout">
    <label className="lk-field lk-master-picker"><span className="lk-field-label">Element-Bearer</span><select className="lk-select" value={character} onChange={event => {
      const choice = starters.find(starter => starter.id === event.target.value);
      if (!choice) throw new Error('Unknown Master character selection.');
      setCharacter(choice.id);
    }}>{masterCharacters.map(starter => <option key={starter.id} value={starter.id}>{starter.name}{account.characters[starter.id] ? '' : ' · Not yet owned'}</option>)}</select></label>
    <div className="lk-master-options" role="group" aria-label={`${getStarter(character).name} Masters`}>
      {masterConduits.filter(entry => entry.character === character).map(entry => {
        const owned = account.masterConduits?.[entry.id] === 1;
        const chosen = selected.includes(entry.id);
        return <button key={entry.id} type="button" className="lk-card lk-master-option"
          data-state={owned ? 'locked' : chosen ? 'selected' : 'actionable'}
          disabled={owned || (!chosen && selected.length >= maximum)}
          aria-pressed={chosen}
          data-rarity="Omnic" data-conduit-element={element} data-accent={element} style={elementStyle} onClick={event => {
            if (!chosen) rarityFeedback(event.currentTarget, 'Omnic');
            setSelected(current => current.includes(entry.id)
              ? current.filter(id => id !== entry.id)
              : current.length < maximum ? [...current, entry.id] : current);
          }}>
          <img className="lk-master-art" draggable={false} src={masterArtUrl(entry.id)} alt="" width={256} height={256} />
          <strong className="lk-card-title">{entry.name}</strong>
          <strong className="conduit-element-label lk-master-element" data-conduit-element={element}>{getElement(element).name}</strong>
          <small className="lk-master-state">Omnic Master{owned ? ' · Owned' : chosen ? ' · Selected' : ''}</small>
          <span className="lk-master-effect">{readableEffect(radiantMasterEffect(entry.id))}</span>
        </button>;
      })}
    </div>
    <section className="lk-master-selected" aria-label="Selected Masters">
      <strong>Selected {selected.length} of {maximum}</strong>
      {entries.length ? <ul>{entries.map(entry => <li key={entry.id}>
        <span>{getStarter(entry.character).name} · {entry.name}</span>
        <Button tone="quiet" aria-label={`Remove ${entry.name} from selection`} onClick={() => setSelected(current => current.filter(id => id !== entry.id))}>Remove</Button>
      </li>)}</ul> : <p className="lk-muted">No Masters selected. You can change characters without losing your selection.</p>}
    </section>
    <footer className="lk-master-footer">
    <Status message={selected.length ? `${selected.length} chest${selected.length === 1 ? '' : 's'} will be spent only after one confirmation.` : emptyStatus} />
    <DialogActions><Button onClick={onClose}>Cancel</Button>
      <Button tone="primary" disabled={!selected.length} onClick={() => { if (selected.length) onChoose(selected); }}>
        {selected.length ? `Choose ${selected.length} Master${selected.length === 1 ? '' : 's'}` : 'Choose Masters'}
      </Button></DialogActions>
    </footer></div>
  </Dialog>;
}

let choosing = false;
export async function chooseMasterConduits(account: Account): Promise<MasterConduitId[] | null> {
  if (choosing) throw new Error('A Master choice is already open.');
  choosing = true;
  const focus = document.activeElement;
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  try {
    return await new Promise<MasterConduitId[] | null>(resolve => {
      flushSync(() => root.render(<MasterChoiceDialog account={account} onChoose={resolve} onClose={() => resolve(null)} />));
    });
  } finally {
    root.unmount(); host.remove(); choosing = false;
    if (focus instanceof HTMLElement && focus.isConnected) focus.focus({ preventScroll: true });
  }
}
export async function chooseMasterConduit(account: Account): Promise<MasterConduitId | null> {
  const selection = await chooseMasterConduits(account);
  return selection?.length === 1 ? selection[0] : null;
}
