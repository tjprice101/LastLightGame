/**
 * Events in Play (D-498 N5): Passion of Crimson Roses and the Moon event as kit activity views. Entry follows
 * the authority's event window (`EventAccess`); a closed or offline event stays browseable with entry disabled.
 */
import { type Account, unlockedInfusionStage } from '../game/account';
import { infusionEncounter, infusionLoot } from '../content/infusions';
import { roseMaterials, roseSaleQuantities } from '../content/roses';
import { bannerPercent } from '../content/standard-banner';
import { devourerHabitats } from '../content/world-lore';
import { roseEventActive, roseAccessMessage, type EventAccess } from '../content/event-schedule';
import { newEventDefinition, newEventMaterialIds, newEventAccessMessage, newEventWindowActive } from '../content/moon-sunshade-events';
import { materialName } from '../content/dungeon-art';
import { button, text } from '../ui-kit/html';
import { activityDetail, infusionEnter, infusionStatus, type ActivityView } from './play-activities';

export const roseEventRules = `<p>${devourerHabitats.roses}</p><p>35 stages, Lv.80-140: two enemies per stage, a boss every fifth stage. Ends November 30, 2026 at 8:00 PM New York time. Online entry only. An encounter already underway may finish; no Continue, Retry or new entries after closure. Pity and event progress are retained for explicitly scheduled reruns. Event materials remain permanently in Material Exchange; all six Roselius forms can be purchased in Event Elemental-Devourers only while the event is ended.</p>
    <p>Enemies at every event level have a 50% capture chance. Captures keep their form and skills, up to Lv.60, and cannot evolve.</p>
    <p>Each enemy drops Prismatica and every unlocked Rosethorn material. Each material starts at 1 when unlocked and increases linearly to these final ranges: Seed 5-6, Bud 4, Bloom 3-4, Crest 2-3, Heart 2 and Soul 1-2. Seed through Heart drop from Stage 1; Soul from Lv.95 (Stage 10). No material boss bonus or Null-Prismatica. Prismatica grows linearly from 9-18 at Stage 1 to 750-1,500 at Stage 35, without a boss multiplier.</p>
    <p>Sell a copy for its form's material: ${roseMaterials.map((material, index) => `${roseSaleQuantities[index]} ${material.name}`).join(', ')}. Locked, squad and Conduit-equipped copies are protected.</p>
    <p>Rosetta, Thornia and Crinso level and evolve with these materials. Late evolutions also consume Roselius worth 3, 8, then 15 Evolution Value (each copy is worth its form, 1-6); you choose the copies. Evolving requires max level.</p>`;

const closedStatus = { line: 'Entry unavailable', locked: true } as const;

export function roseView(account: Account | null, access: EventAccess = { online: true, now: Date.now() }): ActivityView {
  const stage = account ? unlockedInfusionStage(account, 'roses') : 1;
  const open = access.online && roseEventActive(access.now);
  return {
    id: 'roses', name: 'Passion of Crimson Roses', element: 'tranquilitic',
    banner: { path: 'banners/roses-banner.png', alt: 'Passion of Crimson Roses: a rose-filled garden beneath sunny skies.', width: 1904, height: 640 },
    eyebrow: 'Tranquilitic · Event', lore: devourerHabitats.roses,
    facts: [{ label: 'Stages', value: '35' }, { label: 'Enemy levels', value: '80-140' }, { label: 'Drops', value: 'Prismatica · Rosethorn materials · Captures' }],
    status: open ? infusionStatus('roses', 35, account, access.now) : closedStatus,
    rules: `${roseEventRules}<p>Stage ${stage} · Lv.${infusionEncounter('roses', stage).level} · 50% captures · Copies join at Lv.60</p><p>Stage ${stage} drops: ${infusionLoot('roses', stage).specialties.map(drop => `${roseMaterials.find(material => material.id === drop.id)?.name}: ${drop.minimum}-${drop.maximum} · ${bannerPercent(drop.chance)}`).join(' · ')}</p>`,
    loot: { label: 'Rewards across stages', items: [{ id: 'fractalis' }, ...roseMaterials.map(material => ({ id: material.id }))] },
    links: `${button({ label: 'Roses Under Sunny Skies', attrs: 'data-page="summon" data-rose-banner' })}${button({ label: 'Special Banner Archive', attrs: 'data-page="special-banner-archive"' })}`,
    enter: `<p class="lk-play-note" role="status">${text(roseAccessMessage(access))}</p>
      ${open ? infusionEnter({ id: 'roses', name: 'Passion of Crimson Roses' }, account, access.now) : button({ label: 'Event entry unavailable', disabled: true })}`,
    calamity: 'roses',
  };
}

export function moonView(account: Account | null, access: EventAccess = { online: true, now: Date.now() }): ActivityView {
  const event = newEventDefinition('moon');
  const stage = account ? unlockedInfusionStage(account, 'moon') : 1;
  const open = access.online && newEventWindowActive('moon', access.now);
  return {
    id: 'moon', name: event.activityName, element: 'tranquilitic',
    banner: { path: event.activityHeaderArt, alt: 'A lunar gateway overlooking the harbor of unreturned names.', width: 1904, height: 640 },
    eyebrow: 'Tranquilitic · Moon event', lore: 'A lunar gateway overlooking the harbor of unreturned names.',
    facts: [{ label: 'Stages', value: '35' }, { label: 'Enemy levels', value: '80-140' }, { label: 'Drops', value: 'Prismatica · Moonwake materials · Captures' }],
    status: open ? infusionStatus('moon', 35, account, access.now) : closedStatus,
    rules: `<p>50% captures. Copies join at Lv.60. No Null-Prismatica drops.</p><p>Stage ${stage} drops: ${infusionLoot('moon', stage).specialties.map(drop =>
      `${materialName(drop.id)}: ${drop.minimum}-${drop.maximum} · ${bannerPercent(drop.chance)}`).join(' · ')}</p>`,
    loot: { label: 'Rewards across stages', items: [{ id: 'fractalis' }, ...newEventMaterialIds('moon').map(id => ({ id }))] },
    links: button({ label: 'Special Banner Archive', attrs: 'data-page="special-banner-archive"' }),
    enter: `<p class="lk-play-note" role="status">${text(newEventAccessMessage('moon', access.online, access.now))}</p>
      ${open ? infusionEnter({ id: 'moon', name: event.activityName }, account, access.now) : button({ label: 'Event entry unavailable', disabled: true })}`,
  };
}

/** The Crimson Roses activity view on its own (Play renders it through its route). */
export function roseEvent(account: Account | null, _showInformation = true, access: EventAccess = { online: true, now: Date.now() }): string {
  return activityDetail(roseView(account, access), account);
}

export function moonEvent(account: Account | null, access: EventAccess = { online: true, now: Date.now() }): string {
  return activityDetail(moonView(account, access), account);
}
