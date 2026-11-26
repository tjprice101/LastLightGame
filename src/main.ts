import './style.css';
import './fonts.css';
import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/700.css';
import { bindSquadLoadouts, selectSquadLoadout, savedLoadoutOperation, type SavedLoadoutOperation } from './presentation/saved-loadouts';
import { saveSquadLoadout, renameSquadLoadout, equipSquadLoadout, deleteSquadLoadout,
  saveConduitConfiguration, renameConduitConfiguration, equipConduitConfiguration } from './game/account';
import { showStatusToast, type ToastTone } from './presentation/status-toast';
import './sanctuary.css';
import './neutral-theme.css';
import './character-screen.css';
import './presentation/settings-panel.css';
import { settingsPanel } from './presentation/settings-panel';
import './creature-glossary.css';
import './sanctuary-polish.css';
import './interface.css';
import { bindInformation, information } from './presentation/information';
import { bindSelectionPanels } from './presentation/selection-panel';
import { bindStageLoot } from './presentation/stage-loot';
import { maxLevelPreview } from './presentation/max-level';
import { convergentLightMaxPlan, levelCharacterToMaximum, type MaxLevelPlan } from './game/account';
import './numeric-layout.css';
import './sanctuary-layout.css';
import './ambient-background.css';
import { ambientBackground, type AmbientScreen } from './presentation/ambient-background';
import { bindCreatureGlossary } from './presentation/creature-glossary';
import { archives, bindArchives } from './presentation/archives';
import { getStarter, isStarterId, type StarterId } from './content/starters';
import { liveRadiantCalibrationId } from './content/enemy-calibration';
import { characterCopyManagement, squadHub, bindSquadPreview, squadSelectionFromForm } from './presentation/roster';
import { summonHub, bindSummonRates } from './presentation/summon-screen';
import { Journey } from './game/flow';
import { SAVE_KEY } from './game/profile';
import { portrait, portraitAttributes, characterFacing } from './presentation/portrait';
import { conduitStore, updateConduitStore } from './presentation/conduit-store';
import { conduitUpgradeMenu, bindConduitUpgrades, updateConduitUpgradeMenu } from './presentation/conduit-upgrade';
import { getConduit, isConduitId, conduitEffect } from './content/conduits';
import { purchaseConduit, setMachineLootFocus, equipConduit, setCharacterLock, levelCapturedCharacter } from './game/account';
import { bindMachineLootFocus } from './presentation/machine-loot-focus';
import { openMasterChests, openCalamityChest, equipMasterConduit, unequipAllConduits } from './game/account';
import { calamiticTokenPrice, isCalamiticConduitId } from './content/calamitic-conduits';
import { parseCalamityChestId, calamityChest } from './content/calamity';
import { bindActivityDifficulties, bindCalamityEntries, calamityOpeningReward } from './presentation/calamity';
import { getMasterConduit, isMasterConduitId } from './content/master-conduits';
import { chooseMasterConduits } from './ui/master-choice-dialog';
import { masterRewards } from './presentation/master-conduits';
import { characterName } from './content/character-art';
import { uiIcon } from './presentation/ui-icon';
import { currencyIcon } from './presentation/currency-icon';
import { applyBattleSpeed, battleSpeeds, loadBattleSpeed, parseBattleSpeed, saveBattleSpeed, type BattleSpeed } from './presentation/battle-speed';
import { openCalamiticAscension } from './presentation/calamitic-ascension';
import { celebrateUpgrade } from './presentation/upgrade-celebration';
import { rarityFeedback } from './presentation/rarity-feedback';
import { presentUpgrade } from './presentation/upgrade-result';
import { activityTransitionPending, transitionActivity } from './presentation/activity-transition';
import { checkForUpdate } from './presentation/update-check';
import { bindArtworkLoading } from './presentation/artwork-loading';
import { detectAvif } from './presentation/image-format';
import { createSceneBackdrop } from './scene/scene-backdrop';
import { createSceneContext } from './scene/scene-context';
import { applyMotion, loadMotion, saveMotion, reducedMotion, type MotionPreference } from './presentation/settings';
import { commands, defaultBindings, loadBindings, saveBindings, validateBindings } from './game/hotkeys';
import { BattleView, createSession, type BattleSession, type BattleAuthority, type BattleAuthorityResponse } from './presentation/battle-view';
import { RadiantSession, radiantLogStorage } from './online/battle-session';
import { LocalRadiantTransport } from './online/battle-local';
import { readRadiantStudy } from './online/battle-transport';
import type { RadiantCheckpoint } from './online/battle-run';
import { RadiantBattleView } from './presentation/battle-screen';
import { GpuBattleEffects } from './vfx/gpu-effects';
import { restartHistoricalConduitSession } from './presentation/conduit-compatibility';
import { assertActivityAccess } from './game/activity-access';
import { characterHub, characterInformation, homeHub, inventoryHub, isCharacterTab, updateCharacterTab, updateEvolutionSelection } from './presentation/hub';
import { bindInventory, defaultInventorySections, defaultInventoryFilters, inventorySections, inventoryFilters, type InventoryFilters, type InventorySections, type InventoryTab } from './presentation/inventory';
import { loadAccount, ownedProgress, equippedSquad, ownedCharacters, setSquad, summonCharacter, summonCharacters, multiSummonCount, purchaseExchangeMaterial, saveAccountRewards, unlockedStage, unlockedInfusionStage, unlockedOblivionStage, upgradeCharacter, evolutionFodderOptions, creatureSaleOffer, sellCurrencyCreature, type Account, type SummonDraw, ascendCharacter } from './game/account';
import { getCreature } from './content/creatures';
import { getSummonBanner, isSummonBannerId, type SummonBannerId } from './content/summon-banners';
import { isInfusionMode } from './content/infusions';
import { isPlayableDungeon } from './content/dungeons';
import { isWarCharacter } from './content/elemental-war';
import { unlockedWarStage } from './game/account';
import { characterLevelCost, characterEvolutionCost, convergentLightRankCost, displayEvolution, evolutionRarity } from './content/progression';
import { materialName } from './content/dungeon-art';
import { capturedProgress } from './game/character-instances';
import { bindPlayNavigation, playRouteFromHash, playScreen, playSceneElement, storyEntryHash } from './presentation/play-screen';
import { bindEnemyStrength } from './presentation/enemy-strength';
import { bindStoryNavigation } from './presentation/story';
import { storyEncounter, storyRules } from './content/story';
import { unlockedStoryStage } from './game/account';
import { isMenuPage, sanctuaryHeader, sanctuaryContext, sanctuaryDestination, sanctuaryRail, sanctuaryHelpDialog, type MenuPage, type TeamArea } from './presentation/sanctuary';
import { MenuHistory } from './presentation/menu-history';
import { gameChoose, gameConfirm, gameDialogPending, escapeDialogText } from './presentation/game-dialog';
import { bindCreatureBulkSale } from './presentation/creature-bulk-sale';
import { creatureBatchSaleOffer, sellCurrencyCreatures } from './game/account';
import { saleItems } from './presentation/creature-sale';
import { itemShowcase } from './presentation/item-showcase';
import { capturedRarity } from './presentation/owned-companion';
import { rarities, type Rarity } from './content/rarity';
import { exchangeCategory, exchangeProduct, exchangeProducts, isExchangeQuantity, eventMaterialWarning, eventMaterialWarningHidden, eventMaterialWarningRequired, hideEventMaterialWarning } from './content/material-exchange';
import { presentReward } from './presentation/reward-screen';
import { summonReward, summonTenReward } from './presentation/summon-presentation';
import { animateSummonHub } from './presentation/summon-hub';
import { animateSocial } from './presentation/social-luster';
import { animateUnitWorkshop } from './presentation/unit-luster';
import { conduitReward, equipSparkle } from './presentation/conduit-presentation';
import { openOnlineAccount as showOnlineAccount } from './presentation/online-account';
import { onlineStores, type StoreTab } from './presentation/stores-screen';
import { onlineProfile, friendProfileScreen, bindProfileEditor, refreshProfileTracking, refreshFriendPresence, type OnlineProfileDisplay, type SocialDisplay } from './presentation/online-store-profile';
import { assertRoseEventActive, type EventAccess } from './content/event-schedule';
import { bindEventDevourerPurchases, presentSavedEventDevourer } from './presentation/event-devourer-purchase';
import { bindShopHosts, setShopHostLine } from './presentation/shop-host';
import { gameOperation, friendProfile, GameOperationError, type GameOperation, type GameResponse, type Activity, type FriendProfileResponse } from './online/server-game';
import { onlineClient, onlineUsername } from './online/account-client';
import { saveOfflineProgress } from './game/save-file';
import { startAutosave, showAutosaveNotice } from './presentation/autosave';
import { isProfilePictureId } from './content/profile-pictures';
import { profilePicture } from './presentation/profile-picture';
import { chooseProfilePicture } from './presentation/profile-picture-browser';
import { bindFriendChat, onlineChatTransport, type ChatUiState } from './presentation/friend-chat';
import { bindSocialCalendar, type SocialCalendarUiState } from './presentation/social-calendar';
import { socialCalendarOperation, type SocialCalendarCommand } from './online/social-calendar';
import { acquisitionMarkerOperation } from './online/acquisition-markers';
import { bindAcquisitionMarkers } from './presentation/acquisition-markers';
import { acknowledgeAcquisitions, type AcquisitionMarkers } from './game/acquisition-markers';
import { saveAccount } from './game/account';
import './presentation/mono-reference.css';
import { homeScreen, updateHomeAttendance } from './presentation/home-screen';
import { filterTeamCollection, type ReferenceTeamState, type ReferenceTeamView } from './presentation/reference-team';
import { bindCaptureTabs } from './presentation/team-devourers';
import { teamScreen, teamSceneElement } from './presentation/team-screen';
import './presentation/reference-layout.css';
import './presentation/leader-theme.css';
import './presentation/button-style.css';
import { installButtonStyle } from './presentation/button-style';
import { applyLeaderTheme, leaderElement } from './presentation/leader-theme';
import { applyAccent } from './ui-kit/accent';
import { button as kitButton, dialogHead, panel as kitPanel, screen as kitScreen } from './ui-kit/html';
import { installMotion } from './ui-kit/motion';
import { actionFx, sceneKick, setSceneKick } from './ui-kit/fx';
import { mountTitle, mountPlayerInfo, mountStarterSelection, unmountTitle, type OnlineSaveRequest } from './ui/mount';
import type { OfflineChange } from './ui/offline-save-panel';
import { DebugProfileStorage, bindDebugPhrase } from './game/debug-profile';
import './presentation/debug-profile.css';
import './presentation/conduit-loadout.css';
import './presentation/status-toast.css';
import './presentation/bubble-ui.css';
import './presentation/celestial-panels.css';
import './sanctuary-reference.css';
import { celebrate, installBubbleUi, rarityPalette } from './presentation/bubble-ui';
import { saleLabel } from './presentation/creature-sale';
import { applyConduitSearch, bindConduitLoadout, refreshConduitLoadout, resetConduitLoadoutView, type ConduitLoadoutChange } from './presentation/conduit-loadout';
import { BackgroundMusic, battleMusic, defaultMusicPreferences, loadMusicPreferences, saveMusicPreferences } from './presentation/music';
import { createMenuWorkspaceStorage, menuWorkspace } from './game/menu-workspace';
import { formatMenuWorkspace } from './presentation/menu-workspace';
import './presentation/menu-workspace.css';
import './presentation/menu-reference.css';
import './presentation/menu-reference-rollout.css';
import './presentation/unit-workshop.css';
import './presentation/activity-hub.css';
// Interface kit (D-497): after every legacy stylesheet. New screens use only these; legacy-host.css is the temporary bridge.
import './ui-kit/kit.css';
import './ui-kit/controls.css';
import './ui-kit/shell.css';
import './ui-kit/motion.css';
import './ui-kit/overlay.css';
import './ui-kit/dialog.css';
import './ui-kit/toast.css';
import './ui-kit/screens/home.css';
import './ui-kit/screens/play.css';
import './ui-kit/screens/team.css';
import './ui-kit/screens/team-gear.css';
import './ui-kit/screens/summon.css';
import './ui-kit/screens/stores.css';
import './ui-kit/screens/inventory.css';
import './ui-kit/screens/collections.css';
import './ui-kit/screens/sheet.css';
import './ui-kit/screens/loot.css';
import './ui-kit/screens/reward.css';
import './ui-kit/screens/social.css';
import './ui-kit/screens/settings.css';
import './ui-kit/legacy-host.css';

const gameStorage = menuWorkspace ? createMenuWorkspaceStorage() : new DebugProfileStorage(window.localStorage, import.meta.env.DEV);
const preferencesStorage = menuWorkspace ? gameStorage : window.localStorage;
document.documentElement.dataset.menuWorkspace = '';
let musicPreferences = { ...defaultMusicPreferences };
let musicSettingsError = '';
const music = new BackgroundMusic(new Audio(), document, showError);
try {
  musicPreferences = loadMusicPreferences(preferencesStorage);
} catch (error) {
  console.error('Could not load Last Light music settings', error);
  musicSettingsError = `Music settings could not be loaded. ${errorMessage(error)} Save a music setting to repair them.`;
}
music.configure(musicPreferences);
import.meta.hot?.dispose(() => music.dispose());

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Application root is missing.');
const app = root;
bindShopHosts(app);
bindArtworkLoading(document.body);
void detectAvif();
bindInformation(app);
bindSelectionPanels(app);
bindStageLoot(app, () => account);
installButtonStyle(document.body);
const disposeBubbleUi = installBubbleUi(app);
import.meta.hot?.dispose(disposeBubbleUi);
let characterCategory: TeamArea = 'squad';
let teamView: ReferenceTeamView = 'detail';
let teamElement = '';
let teamSort: 'level' | 'name' | 'element' = 'level';
let teamQuery = '';
let conduitSearch = '';
let selectedCapture: string | undefined;
let pendingMaxLevel: MaxLevelPlan | null = null;
const journey = new Journey();
let menuPage: MenuPage = 'home';
let characterTab = 'overview';
let selectedCharacter: StarterId | null = null;
let selectedBanner: SummonBannerId = 'standard';
let motionPreference: MotionPreference = 'system';
let settingsError = '';
let speed: BattleSpeed = 1;
let speedError = '';
let bindings = { ...defaultBindings };
let hotkeyError = '';
let battleSession: BattleSession | null = null;
let masterOpening = false;
let battleView: BattleView | null = null;
let fractalis: number | null = null;
let account: Account | null = null;
let walletError = '';
let playMode: 'legacy' | 'online' = 'legacy';
let onlineWallet: Account | null = null;
let playerProfile: OnlineProfileDisplay | null = null;
let socialDisplay: SocialDisplay | undefined;
let chatIdentity: string | null = null;
let chatUiState: ChatUiState = { drafts: new Map(), query: '' };
let disposeFriendChat: (() => void) | null = null;
let disposeSocialCalendar: (() => void) | null = null;
let disposeAcquisitionMarkers: (() => void) | null = null;
const socialCalendarUiState: SocialCalendarUiState = {};
let storeTab: StoreTab = 'materials';
let serverClock: { time: number; received: number } | null = null;
function eventAccess(): EventAccess {
  return { online: playMode === 'online' && serverClock !== null,
    now: serverClock ? serverClock.time + performance.now() - serverClock.received : Date.now() };
}
function assertTimedEventAccess(): void {
  const access = eventAccess();
  if (!access.online) throw new Error('Sign in online to use this timed event.');
  assertRoseEventActive(access.now);
}
let storeConduit: string | undefined;
let upgradeConduitSelection: string | undefined;
let storeRarity = '';
let marketMaterial = 'infernic';
let marketFrame = 'default';
let profileTab: 'info' | 'friends' | 'chats' = 'info';
/** Transient D-340 friend view; cleared by any navigation, never saved. */
let viewedFriend: FriendProfileResponse | null = null;
let friendRequestTab: 'incoming' | 'outgoing' = 'incoming';
let playerInfoOpen = false;
let onlineRevision = 0;
let onlinePending: { operation: GameOperation; requestId: string; revision: number } | null = null;
let onlineBusy = false;
const localRadiant = new LocalRadiantTransport(gameStorage, () => journey.profile?.starterId ?? null);
let radiantSession: RadiantSession | null = null;
let radiantView: RadiantBattleView | null = null;

function disposeRadiantBattle(): void {
  radiantView?.dispose();
  radiantView = null;
  radiantSession?.dispose();
  radiantSession = null;
}

async function readRadiantCheckpoint(): Promise<RadiantCheckpoint> {
  const checkpoint = await (playMode === 'online' ? readRadiantStudy() : localRadiant.read());
  if (checkpoint.notice) showError(checkpoint.notice, 'info');
  return checkpoint;
}

function createRadiantSession(checkpoint: RadiantCheckpoint): RadiantSession {
  return playMode === 'online' ? new RadiantSession(checkpoint, undefined, undefined, radiantLogStorage())
    : new RadiantSession(checkpoint, localRadiant, undefined, radiantLogStorage());
}

async function refreshAfterRadiant(): Promise<void> {
  if (playMode === 'online') applyOnline(await gameOperation({ kind: 'read' }));
  else account = loadAccount(gameStorage);
  fractalis = account?.fractalis ?? fractalis;
}

function finishRadiantReceipt(session: RadiantSession): void {
  const receipt = session.view().presentation;
  if (receipt) session.finishPresentation(receipt.requestId);
}

/** Ends the saved Radiant encounter (rewards already committed). False keeps the battle open. */
async function exitRadiantRun(confirm: boolean): Promise<boolean> {
  const session = radiantSession;
  if (!session) return true;
  const view = session.view();
  if (view.saved.run) {
    if (view.busy || view.pending || view.presentation) {
      showError('Wait for the saved action to finish before leaving this battle.');
      return false;
    }
    if (confirm && !await gameConfirm('Leave this battle? Earned rewards are kept; the current encounter ends.',
      { title: 'Exit battle', confirmLabel: 'Exit · Keep rewards' })) return false;
    await session.perform({ kind: 'exit' });
    finishRadiantReceipt(session);
  }
  disposeRadiantBattle();
  await refreshAfterRadiant();
  return true;
}

function openSettingsDrawer(): void {
  const drawer = app.querySelector<HTMLDialogElement>('#settings-drawer');
  if (!drawer) throw new Error('Settings drawer is missing.');
  drawer.showModal();
}

function mountRadiantBattle(host: HTMLElement): void {
  const session = radiantSession;
  if (!session?.view().saved.run) throw new Error('No battle is in progress.');
  radiantView?.dispose();
  radiantView = new RadiantBattleView(host, session, () => {
    try { openSettingsDrawer(); } catch (error) { showError(errorMessage(error)); }
  }, new GpuBattleEffects(host), () => {
    radiantView = null;
    session.dispose();
    if (radiantSession === session) radiantSession = null;
    void refreshAfterRadiant().then(() => backMenu()).catch(error => {
      console.error('Battle exit navigation failed', error);
      showError(errorMessage(error));
    });
  });
  if (session.view().entrancePending) void radiantView.finishEntrance().catch(error => showError(errorMessage(error)));
}

function openOnlineAccount(onPlay?: () => Promise<void>): void {
  if (gameStorage.active) {
    showError('Exit the debug profile before accessing online accounts. Your real account is unchanged.');
    return;
  }
  showOnlineAccount(onPlay ?? (() => enterOnline()));
}

function applyOnline(response: GameResponse, updateSession = true): void {
  if (response.serverTime !== undefined) serverClock = { time: response.serverTime, received: performance.now() };
  onlineRevision = response.revision;
  onlineWallet = response.account;
  account = structuredClone(response.account);
  playerProfile = response.profile;
  socialDisplay = response.social;
  fractalis = response.account.fractalis;
  if (updateSession) battleSession = response.session;
  const balance = app.querySelector('#fractalis-balance');
  const premium = app.querySelector('#lycalis-balance');
  if (balance) balance.textContent = String(response.account.fractalis);
  if (premium) premium.textContent = String(response.account.lycalis);
}

async function performOnline(operation: GameOperation): Promise<GameResponse> {
  if (gameStorage.active) throw new Error('Online operations are disabled in the isolated debug profile.');
  if (onlineBusy) throw new Error('An online operation is already in progress.');
  if (onlinePending && JSON.stringify(onlinePending.operation) !== JSON.stringify(operation)) {
    throw new Error('Retry the previous operation first. Its saved outcome is not yet confirmed.');
  }
  const pending = onlinePending ?? { operation, requestId: crypto.randomUUID(), revision: onlineRevision };
  onlinePending = pending;
  onlineBusy = true;
  try {
    const response = await gameOperation(pending.operation, pending.revision, pending.requestId);
    const viewUpdatesSession = operation.kind === 'act' || operation.kind === 'endTurn' || operation.kind === 'continue' || operation.kind === 'retry';
    applyOnline(response, !viewUpdatesSession);
    onlinePending = null;
    return response;
  } catch (error) {
    if (error instanceof GameOperationError && error.status !== undefined && error.status < 500) {
      onlinePending = null;
      if (error.status === 409) {
        const fresh = await gameOperation({ kind: 'read' });
        applyOnline(fresh);
        if (fresh.starterId) {
          journey.profile = { version: 1, starterId: fresh.starterId };
          journey.screen = 'menu';
        }
        if (journey.screen === 'menu') {
          if (menuPage === 'battle' && !battleSession) menuPage = 'gameplay';
          renderMenu();
          showError('Your online account changed in another session. The latest saved state has been loaded; review it before trying again.');
        }
      }
    }
    throw error;
  } finally {
    onlineBusy = false;
    if (onlinePending) showError('The server outcome is not yet confirmed. Retry the same pending operation before continuing.');
  }
}

async function enterOnline(progressReady = false): Promise<void> {
  if (menuWorkspace) throw new Error('Online accounts are disabled in the isolated local menu workspace. Your real account is unchanged.');
  if (gameStorage.active) throw new Error('Exit the debug profile before playing online.');
  const response = await gameOperation({ kind: 'read' });
  playMode = 'online';
  onlinePending = null;
  applyOnline(response);
  menuHistory.clear();
  resetConduitLoadoutView();
  disposeRadiantBattle();
  let resumed = false;
  if (response.starterId) {
    try {
      const checkpoint = await readRadiantStudy();
      if (checkpoint.run) { radiantSession = new RadiantSession(checkpoint, undefined, undefined, radiantLogStorage()); resumed = true; }
    } catch (error) { console.error('Saved battle could not be resumed', error); }
  }
  menuPage = resumed ? 'battle' : (response.account.storyCompleted ?? 0) < storyRules.regionStages ? 'story' : 'home';
  selectedCharacter = null;
  journey.selected = null;
  journey.profile = response.starterId ? { version: 1, starterId: response.starterId } : null;
  journey.screen = response.starterId ? 'menu' : 'selection';
  playerInfoOpen = !response.starterId && !progressReady;
  render();
  focusHeading();
}

async function enterBattle(activity: Activity): Promise<void> {
  if (activity.kind === 'infusion' && activity.mode === 'roses') assertTimedEventAccess();
  assertActivityAccess(currentAccount(), activity);
  disposeRadiantBattle();
  const session = createRadiantSession(await readRadiantCheckpoint());
  try {
    // A previous saved encounter ends here; its rewards were committed per kill.
    if (session.view().saved.run) {
      await session.perform({ kind: 'exit' });
      finishRadiantReceipt(session);
    }
    await session.perform({ kind: 'start', activity, calibration: liveRadiantCalibrationId });
    finishRadiantReceipt(session);
  } catch (error) {
    session.dispose();
    await refreshAfterRadiant().catch(() => undefined);
    throw error;
  }
  radiantSession = session;
  await refreshAfterRadiant();
}

async function authorityReply(operation: GameOperation): Promise<BattleAuthorityResponse> {
  const response = await performOnline(operation);
  if (!response.session) throw new Error('The server did not return the active battle.');
  return { session: response.session, result: response.result };
}

function battleAuthority(): BattleAuthority {
  const runId = (): string => {
    if (!battleSession) throw new Error('The online battle session is missing.');
    return battleSession.runId;
  };
  return {
    action: (actorId, action, targetId, cleanseChoice) => authorityReply({ kind: 'act', runId: runId(), actorId, action, targetId,
      ...(cleanseChoice ? { cleanseChoice } : {}) }),
    endTurn: () => authorityReply({ kind: 'endTurn', runId: runId() }),
    nextStage: () => authorityReply({ kind: 'continue', runId: runId() }),
    nextWave: () => authorityReply({ kind: 'continue', runId: runId() }),
    retry: () => authorityReply({ kind: 'retry', runId: runId() }),
  };
}

function currentAccount(): Account {
  if (playMode === 'legacy') return loadAccount(gameStorage);
  if (!onlineWallet) throw new Error('Online account is unavailable. Reconnect before playing.');
  return structuredClone(onlineWallet);
}

function updateProfileAvatar(): void {
  if (!playerProfile || !account) return;
  const avatar = app.querySelector<HTMLButtonElement>('.lk-topbar [data-page="profile"]');
  if (!avatar) return;
  const preview = document.createElement('span');
  preview.className = 'profile-frame-preview lk-avatar online-header-avatar';
  preview.dataset.profileFrame = playerProfile.frame;
  preview.innerHTML = profilePicture(playerProfile.icon);
  avatar.replaceChildren(preview);
  avatar.setAttribute('aria-label', `Open profile for ${playerProfile.displayName}`);
}
interface MenuSnapshot {
  page: MenuPage;
  hash: string;
  characterTab: string;
  characterCategory: TeamArea;
  teamView: ReferenceTeamView;
  teamElement: string;
  teamSort: 'level' | 'name' | 'element';
  teamQuery: string;
  storeConduit: string | undefined;
  upgradeConduitSelection: string | undefined;
  storeRarity: string;
  storeTab: StoreTab;
  marketMaterial: string;
  marketFrame: string;
  profileTab: 'info' | 'friends' | 'chats';
  friendRequestTab: 'incoming' | 'outgoing';
  selectedCharacter: StarterId | null;
  selectedCapture: string | undefined;
  selectedBanner: SummonBannerId;
  summonRateStars?: string;
  inventoryTab: InventoryTab;
  inventoryExpanded: InventorySections;
  inventoryFilters: InventoryFilters;
  gallery: string | undefined;
  difficulties: { activity: string; difficulty: string }[];
  calamityTiers: { activity: string; tier: string }[];
  controls: { attributes: [string, string][]; value: string }[];
  panels: { key: string; top: number; left: number }[];
  scroll: number;
}
const menuHistory = new MenuHistory<MenuSnapshot>();
let inventoryTab: InventoryTab = 'materials';
let inventoryExpanded: InventorySections = { ...defaultInventorySections };
let inventoryFilterState: InventoryFilters = { ...defaultInventoryFilters };

function menuSnapshot(): MenuSnapshot {
  return {
    page: menuPage, hash: location.hash, characterTab, characterCategory, teamView, teamElement, teamSort, teamQuery,
    storeConduit, upgradeConduitSelection, storeRarity, storeTab, marketMaterial, marketFrame, profileTab, friendRequestTab,
    selectedCharacter, selectedCapture, selectedBanner, inventoryTab,
    inventoryExpanded: menuPage === 'inventory' ? inventorySections(app) : { ...inventoryExpanded },
    inventoryFilters: menuPage === 'inventory' ? inventoryFilters(app) : { ...inventoryFilterState },
    summonRateStars: app.querySelector<HTMLButtonElement>('[data-rate-stars][aria-pressed="true"]')?.dataset.rateStars,
    gallery: app.querySelector<HTMLElement>('[data-archive-gallery][aria-pressed="true"]')?.dataset.archiveGallery,
    difficulties: Array.from(app.querySelectorAll<HTMLButtonElement>('[data-difficulty][aria-selected="true"]')).map(button => ({
      activity: button.closest<HTMLElement>('[data-activity-difficulty]')!.dataset.activityDifficulty!,
      difficulty: button.dataset.difficulty!,
    })),
    calamityTiers: Array.from(app.querySelectorAll<HTMLButtonElement>('[data-calamity-choice][aria-selected="true"]')).map(button => ({
      activity: button.closest<HTMLElement>('[data-calamity-tiers]')!.dataset.calamityTiers!,
      tier: button.dataset.calamityChoice!,
    })),
    controls: Array.from(app.querySelectorAll<HTMLSelectElement>(':is(.sanctuary-content, .lk-screen) select:not([data-conduit-slot]):not([data-capture-conduit])')).map((control) => ({
      attributes: Array.from(control.attributes).filter((attribute) => attribute.name === 'id' || attribute.name.startsWith('data-') && attribute.name !== 'data-selection-source').map((attribute) => [attribute.name, attribute.value]),
      value: control.value,
    })),
    panels: Array.from(app.querySelectorAll<HTMLElement>('[data-menu-scroll], .activity-group')).map((panel) => ({
      key: panel.dataset.menuScroll ?? panel.id, top: panel.scrollTop, left: panel.scrollLeft,
    })),
    scroll: window.scrollY,
  };
}

const updateBlocked = (): boolean => (journey.screen === 'menu' && menuPage === 'battle') ||
  Boolean(app.querySelector('#battle-root'));
function checkUpdates(force = false): void {
  void checkForUpdate({ blocked: updateBlocked, force });
}
window.setInterval(() => checkUpdates(), 5 * 60_000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdates(); });

function visitMenu(page: MenuPage): void {
  checkUpdates();
  const destination = sanctuaryDestination(page);
  viewedFriend = null;
  menuHistory.visit(menuSnapshot(), destination, destination === 'team');
  if (destination === 'team') characterCategory = 'bearers';
  if (page === 'team' || page === 'character') teamView = 'detail';
  if (page === 'squad') { characterCategory = 'squad'; teamView = 'formation'; }
  menuPage = destination;
  // Continue Story opens the player's current region (D-498 N5b); Play's Story card opens the map.
  if (page === 'story') history.replaceState(null, '', storyEntryHash(account));
  // The rail's Play opens the overview; Home's Events tile opens Play's Events (D-498 N5).
  if (page === 'gameplay') history.replaceState(null, '', '#gameplay');
  if (page === 'events') history.replaceState(null, '', '#gameplay-events');
}

async function backMenu(): Promise<void> {
  if (activityTransitionPending()) return;
  await transitionActivity(async () => {
    if (menuPage === 'battle' && !await exitRadiantRun(true)) return;
    const fallback: MenuSnapshot = {
      ...menuSnapshot(), page: menuPage === 'battle' ? 'gameplay' : 'home', hash: '', gallery: undefined,
      difficulties: [], calamityTiers: [], controls: [], panels: [], scroll: 0,
    };
    const previous = menuHistory.back(fallback);
    battleSession = null;
    disposeRadiantBattle();
    viewedFriend = null;
    menuPage = previous.page;
    characterTab = previous.characterTab;
    characterCategory = previous.characterCategory;
    teamView = previous.teamView;
    teamElement = previous.teamElement;
    teamSort = previous.teamSort;
    teamQuery = previous.teamQuery;
    storeConduit = previous.storeConduit;
    upgradeConduitSelection = previous.upgradeConduitSelection;
    storeRarity = previous.storeRarity;
    storeTab = previous.storeTab;
    marketMaterial = previous.marketMaterial;
    marketFrame = previous.marketFrame;
    profileTab = previous.profileTab;
    friendRequestTab = previous.friendRequestTab;
    selectedCharacter = previous.selectedCharacter;
    selectedCapture = previous.selectedCapture;
    selectedBanner = previous.selectedBanner;
    inventoryTab = previous.inventoryTab;
    inventoryExpanded = { ...previous.inventoryExpanded };
    inventoryFilterState = { ...previous.inventoryFilters };
    history.replaceState(null, '', `${location.pathname}${location.search}${previous.hash}`);
    renderMenu();
    checkUpdates(true);
    if (previous.summonRateStars !== undefined) {
      const filter = app.querySelector<HTMLButtonElement>(`[data-rate-stars="${previous.summonRateStars}"]`);
      if (!filter) throw new Error('Saved banner rate filter is unavailable.');
      filter.click();
    }
    for (const saved of previous.difficulties) app.querySelector<HTMLButtonElement>(`[data-activity-difficulty="${saved.activity}"] [data-difficulty="${saved.difficulty}"]`)?.click();
    for (const saved of previous.calamityTiers) app.querySelector<HTMLButtonElement>(`[data-calamity-tiers="${saved.activity}"] [data-calamity-choice="${saved.tier}"]`)?.click();
    if (previous.gallery) app.querySelector<HTMLButtonElement>(`[data-archive-gallery="${previous.gallery}"]`)?.click();
    for (const saved of previous.controls) {
      const control = Array.from(app.querySelectorAll<HTMLSelectElement>(':is(.sanctuary-content, .lk-screen) select')).find((candidate) =>
        saved.attributes.every(([name, value]) => candidate.getAttribute(name) === value));
      if (!control || !Array.from(control.options).some((option) => option.value === saved.value && !option.disabled)) continue;
      control.value = saved.value;
      if (control.matches('[data-character-filter], #glossary-area, [data-loot-stage], #squad-form select, [data-dungeon-stage], [data-oblivion-stage], [data-infusion-stage], [data-war-stage]')) control.dispatchEvent(new Event('change', { bubbles: true }));
    }
    for (const saved of previous.panels) {
      const panel = app.querySelector<HTMLElement>(`[data-menu-scroll="${saved.key}"], .activity-group[id="${saved.key}"]`);
      if (!panel) throw new Error('Saved menu scroll panel is unavailable.');
      panel.scrollTop = saved.top;
      panel.scrollLeft = saved.left;
    }
    window.scrollTo({ top: previous.scroll, behavior: 'instant' });
  });
}
try {
  account = currentAccount();
  fractalis = account.fractalis;
} catch (error) {
  console.error('Could not load Last Light Prismatica balance', error);
  walletError = errorMessage(error);
}
try {
  motionPreference = loadMotion(gameStorage);
} catch (error) {
  console.error('Could not load Last Light settings', error);
  settingsError = `Settings could not be loaded. ${errorMessage(error)} System motion preferences remain active; save a setting to replace the unreadable value.`;
}
try {
  bindings = loadBindings(gameStorage);
} catch (error) {
  console.error('Could not load Last Light hotkeys', error);
  hotkeyError = `Hotkeys could not be loaded. ${errorMessage(error)} Default keys are active; save new bindings in Settings to repair them.`;
}
applyMotion(motionPreference);
installMotion();
try {
  speed = loadBattleSpeed(gameStorage);
} catch (error) {
  console.error('Could not load Last Light battle speed', error);
  speedError = `Battle speed could not be loaded. ${errorMessage(error)} 1x is active; choose a speed in battle to repair the saved value.`;
}
applyBattleSpeed(speed);
const backdrop = createSceneBackdrop(document.querySelector<HTMLElement>('#backdrop')!);
// Saved successes pulse through the living scene (D-496).
setSceneKick(amount => backdrop.kick(amount));
// Scene and interface accent move together; a screen can make both follow its selected item (D-498).
const sceneContext = createSceneContext(backdrop, accent => applyAccent(document.documentElement, accent));

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

function squadSession(current: Account, destination?: Parameters<typeof createSession>[2]): BattleSession {
  const ids = equippedSquad(current);
  const leader = ids.find(isStarterId) ?? journey.profile?.starterId;
  if (!leader) throw new Error('Saved starter definition is missing.');
  return createSession(leader, ownedProgress(current, leader), destination, { ids, progress: current.characters, equipment: current.conduitEquipment, captures: current.capturedCharacters, upgrades: current.conduitUpgrades, masters: current.masterEquipment });
}

function showError(message: string, tone: ToastTone = 'error'): void {
  const status = app.querySelector<HTMLElement>('dialog[open] #settings-error') ??
    app.querySelector<HTMLElement>('#status');
  if (!status) throw new Error('Status region is missing.');
  if (!message.trim()) {
    status.textContent = '';
    delete status.dataset.toastTone;
    return;
  }
  const pending =  Boolean(playMode === 'online' && onlinePending && !onlineBusy);
  const target = status.id === 'status' ? showStatusToast(status, message, { persistent: pending, tone }) : status;
  if (target === status) status.textContent = message;
  if (pending) {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.dataset.retryOnline = '';
    retry.className = 'lk-button';
    retry.dataset.variant = 'secondary';
    retry.innerHTML = '<span>Retry pending operation</span>';
    target.append(' ', retry);
  }
}

/** Shell chrome. `migrated` screens are kit markup and render straight into the stage; `legacyDialogs` are the
 * shared dialogs that are still legacy-styled (Settings, Help, Max Level), kept in a box-less legacy host. */
interface ShellChrome { top: string; rail: string; migrated?: boolean; legacyDialogs?: string }

function frame(body: string, battle = false, sanctuary = false, chrome: ShellChrome | null = null): void {
  disposeFriendChat?.();
  disposeFriendChat = null;
  disposeSocialCalendar?.();
  disposeSocialCalendar = null;
  disposeAcquisitionMarkers?.();
  disposeAcquisitionMarkers = null;
  const identity = playMode === 'online' ? playerProfile?.username ?? null : null;
  if (identity !== chatIdentity) {
    chatIdentity = identity;
    chatUiState = { drafts: new Map(), query: '' };
  }
  unmountTitle();
  const leader = leaderElement(journey.profile ? account : null, battle ? battleSession?.state : undefined);
  applyLeaderTheme(document.documentElement, leader);
  document.body.classList.toggle('in-battle', battle);
  const backgroundScreen: AmbientScreen = battle ? 'battle' : !sanctuary
    ? journey.screen === 'selection' ? 'selection' : 'title'
    : menuPage === 'conduit-store' || menuPage === 'conduit-upgrade' ? 'stores' : menuPage === 'archives' || menuPage === 'glossary' ? 'collections' : menuPage === 'special-banner-archive' ? 'summon' : menuPage === 'profile' ? 'home' : menuPage === 'team' ? characterCategory === 'squad' ? 'squad' : 'character' : menuPage;
  // The living scene follows the screen and sleeps in battle, which frees the GPU for the battle effect layer (D-484, D-496).
  sceneContext.show(backgroundScreen, leader);
  // Menu shell (D-498 step N2): a fixed page of top bar, left rail and stage; Tab runs top bar, rail, content. A
  // screen not yet rebuilt renders in the legacy host, where its old stylesheets still match; nothing outside
  // `.lk-legacy` uses a legacy class.
  app.innerHTML = battle ? `<div class="battle-screen">${body}${ambientBackground(backgroundScreen)}<p id="status" class="status" role="alert"></p></div>` : sanctuary && chrome?.migrated ? `<div class="lk-shell" data-lk-page="${menuPage}">
    ${chrome.top}
    ${chrome.rail}
    <div class="lk-stage">${body}<p id="status" class="status lk-toast" role="alert"></p></div>
    <div class="shell sanctuary-shell lk-legacy lk-legacy-dialogs">${chrome.legacyDialogs ?? ''}</div>
  </div>` : sanctuary && chrome ? `<div class="lk-shell" data-lk-page="${menuPage}">
    ${chrome.top}
    ${chrome.rail}
    <div class="lk-stage"><div class="shell sanctuary-shell lk-legacy">
      ${ambientBackground(backgroundScreen)}
      ${body}
      <p id="status" class="status lk-toast" role="alert"></p>
    </div></div>
  </div>` : `<div class="shell ${sanctuary ? 'sanctuary-shell' : ''}">
    ${ambientBackground(backgroundScreen)}
    ${sanctuary ? '' : '<header class="masthead"><span class="brand-mark">L · L</span><span>LAST LIGHT</span><span class="build-label">PRELUDE &middot; 0.1</span></header>'}
    ${body}
    <p id="status" class="status lk-toast" role="alert"></p>
    ${sanctuary ? '' : '<footer><span>AN ORIGINAL GACHA RPG</span><span>A WORLD WAITING TO AWAKEN</span></footer>'}
  </div>`;
  if (gameStorage.active) app.insertAdjacentHTML('beforeend', `<aside class="debug-profile-banner" aria-label="Debug profile"><strong>${menuWorkspace ? 'LOCAL DESIGN WORKSPACE · Isolated test save · Online features unavailable' : 'DEBUG · Isolated test profile'}</strong><button type="button" class="text-button" data-exit-debug>${menuWorkspace ? 'Reset test save' : 'Exit debug'}</button></aside>`);
  if (sanctuary) formatMenuWorkspace(app);
  if (sanctuary && !battle && !viewedFriend && journey.profile && account) {
    const markerIdentity = playMode === 'online' ? playerProfile?.username : null;
    const mergeMarkers = (markers: AcquisitionMarkers): AcquisitionMarkers => {
      if (!account) return markers;
      const merged = { ...account.acquisitionMarkers };
      for (const [key, seen] of Object.entries(markers)) merged[key] = merged[key] === true || seen;
      account.acquisitionMarkers = merged;
      if (onlineWallet) onlineWallet.acquisitionMarkers = { ...merged };
      return merged;
    };
    let disposed = false;
    let release: (() => void) | undefined;
    const bind = () => {
      release?.();
      release = bindAcquisitionMarkers(app, {
        account: () => account ?? {},
        acknowledge: async keys => {
          if (playMode === 'online') {
            if (gameStorage.active || playerProfile?.username !== markerIdentity) throw new Error('Your online account changed. No new-item markers were cleared.');
            const snapshot = await acquisitionMarkerOperation(keys);
            if (disposed || playerProfile?.username !== markerIdentity) return snapshot.markers;
            return mergeMarkers(snapshot.markers);
          }
          const current = loadAccount(gameStorage);
          current.acquisitionMarkers = acknowledgeAcquisitions(current, keys);
          account = saveAccount(gameStorage, current);
          return account.acquisitionMarkers!;
        },
        error: message => { if (!disposed) showError(message); },
      });
    };
    bind();
    const refresh = async () => {
      if (disposed || playMode !== 'online' || playerProfile?.username !== markerIdentity) return;
      try {
        const snapshot = await acquisitionMarkerOperation();
        if (disposed || playerProfile?.username !== markerIdentity) return;
        mergeMarkers(snapshot.markers);
        app.dispatchEvent(new Event('last-light-acquisition-change'));
      } catch (error) { if (!disposed) showError(errorMessage(error)); }
    };
    if (markerIdentity) void refresh();
    const timer = markerIdentity ? window.setInterval(() => { void refresh(); }, 20000) : undefined;
    const focused = () => { void refresh(); };
    window.addEventListener('focus', focused);
    disposeAcquisitionMarkers = () => {
      disposed = true; release?.();
      if (timer !== undefined) window.clearInterval(timer);
      window.removeEventListener('focus', focused);
    };
  }
  const radiantActivity = radiantSession?.view().saved.run?.anchor.activity;
  music.setTrack(battle ? radiantActivity ? battleMusic({ story: radiantActivity.kind === 'story' ? { storyStage: radiantActivity.stage } : undefined, dungeon: radiantActivity.kind === 'dungeon' ? { element: radiantActivity.element } : undefined } as Parameters<typeof battleMusic>[0]) : null : 'main-theme');
}

function focusHeading(): void {
  app.querySelector<HTMLElement>('h1')?.focus();
}

async function enter(): Promise<void> {
  try {
    if (!gameStorage.active && (playMode === 'online' ||
      import.meta.env.VITE_SUPABASE_URL && await onlineUsername())) {
      await enterOnline();
      return;
    }
  } catch (error) {
    console.error('Online entry failed', error);
    showError(`Unable to open your online account. ${errorMessage(error)}`);
    return;
  }
  try {
    playerInfoOpen = false;
    playMode = 'legacy';
    onlineWallet = null;
    playerProfile = null;
    journey.profile = null;
    journey.enter(gameStorage);
    render();
    focusHeading();
  } catch (error) {
    console.error('Could not load Last Light profile', error);
    playerInfoOpen = true;
    render();
    showError(`Unable to open your local save. ${errorMessage(error)} Load a backup or delete the unreadable data in Player info.`);
  }
}

function renderTitle(): void {
  checkUpdates();
  frame('<div id="react-title"></div>');
  mountTitle(app.querySelector<HTMLElement>('#react-title')!, {
    onOffline: enter,
    onOnline: () => openOnlineAccount(() => enterOnline()),
  });
}

function openPlayerInfo(): void {
  if (gameStorage.active) {
    showError('Save-data management is unavailable in debug mode. Exit debug to access your real saves.');
    return;
  }
  playerInfoOpen = true;
  render();
  focusHeading();
}

let autosaveIdentity: string | null = null;
let stopAutosave: (() => void) | null = null;
let onlineCheckpointBusy = false;
async function saveOnlineCheckpoint(): Promise<boolean> {
  if (playMode !== 'online' || !playerProfile || onlineBusy || onlinePending || onlineCheckpointBusy) return false;
  onlineCheckpointBusy = true;
  const revision = onlineRevision;
  const profile = playerProfile;
  try {
    let saved: GameResponse;
    try { saved = await gameOperation({ kind: 'checkpoint' }, revision); }
    catch (error) {
      if (playMode !== 'online' || playerProfile !== profile || onlineBusy || onlinePending || revision !== onlineRevision) return false;
      throw error;
    }
    if (playMode !== 'online' || playerProfile !== profile || onlineBusy || onlinePending || revision !== onlineRevision) return false;
    if (saved.revision !== revision) throw new Error('Save check found newer online progress. Refresh your account before continuing.');
    Object.assign(playerProfile, saved.profile);
    refreshProfileTracking(app, playerProfile);
    socialDisplay = saved.social;
    refreshFriendPresence(app, saved.social);
    return true;
  } finally { onlineCheckpointBusy = false; }
}

app.addEventListener('player-save-online', event => {
  const { resolve, reject } = (event as CustomEvent<OnlineSaveRequest>).detail;
  void saveOnlineCheckpoint().then(saved => {
    if (!saved) throw new Error('A save or game operation is pending. Finish or retry it, then save again.');
    showAutosaveNotice();
    resolve();
  }).catch(reject);
});
function syncAutosave(): void {
  const identity = !gameStorage.active && journey.screen !== 'title' && journey.profile
    ? `${playMode}:${playerProfile?.username ?? journey.profile.starterId}` : null;
  if (identity === autosaveIdentity) return;
  stopAutosave?.();
  stopAutosave = null;
  autosaveIdentity = identity;
  document.querySelector('.autosave-notice')?.remove();
  if (!identity) return;
  stopAutosave = startAutosave(async () => {
    if (gameStorage.active || journey.screen === 'title' || !journey.profile) return false;
    if (playMode === 'legacy') {
      saveOfflineProgress(gameStorage);
      return true;
    }
    return saveOnlineCheckpoint();
  }, showAutosaveNotice, error => {
    console.error('Autosave failed', error);
    showError(`Autosave failed. ${errorMessage(error)}`);
  });
}

function renderPlayerInfo(): void {
  if (gameStorage.active) throw new Error('Real save-data management cannot open in the debug profile.');
  frame('<div id="react-player-info"></div>');
  mountPlayerInfo(app.querySelector<HTMLElement>('#react-player-info')!, {
    onChanged: offlineSaveChanged,
    onReady: () => enterOnline(true),
    onAccount: () => openOnlineAccount(() => enterOnline()),
    onClose: () => {
      playerInfoOpen = false;
      if (playMode === 'online' && !journey.profile) journey.screen = 'title';
      render(); focusHeading();
    },
  });
}

function renderSelection(): void {
  checkUpdates();
  frame('<div id="react-starter-selection"></div>');
  mountStarterSelection(app.querySelector<HTMLElement>('#react-starter-selection')!, {
    initialSelected: journey.selected ?? undefined,
    onSelect: id => journey.select(id),
    onPlayerInfo: playMode === 'online' ? undefined : () => { playerInfoOpen = true; renderPlayerInfo(); focusHeading(); },
    onBegin: async () => {
      try {
        if (playMode === 'online') {
          const starterId = journey.selected;
          if (starterId !== 'ember' && starterId !== 'tide' && starterId !== 'sprout') throw new Error('Choose an available starter.');
          const response = await performOnline({ kind: 'bootstrap', starterId });
          if (!response.starterId) throw new Error('The server did not save your starter.');
          journey.profile = { version: 1, starterId: response.starterId };
          journey.screen = 'menu';
        } else journey.confirm(gameStorage);
        menuPage = 'story';
        renderMenu();
        focusHeading();
      } catch (error) {
        console.error('Could not save Last Light starter', error);
        showError(`Your Element-Bearer was not saved. ${errorMessage(error)} Please retry; the journey has not advanced.`);
      }
    },
  });
}

/** Screens rebuilt on the interface kit (D-497). Each G step adds its pages here. */
const migratedPages: ReadonlySet<MenuPage> = new Set<MenuPage>(['home', 'gameplay', 'story', 'team', 'character', 'squad', 'summon', 'special-banner-archive', 'inventory', 'stores', 'conduit-store', 'conduit-upgrade', 'collections', 'archives', 'glossary', 'profile']);
let lastRenderedPage: string | null = null;

function renderMenu(): void {
  battleView?.destroy();
  battleView = null;
  radiantView?.dispose();
  radiantView = null;
  if (!journey.profile) throw new Error('The opening menu requires a saved Element-Bearer.');
  const starter = getStarter(journey.profile.starterId);
  try {
    account = currentAccount();
    if (playMode === 'online' && (!account.characters[starter.id] || !account.squad?.length)) throw new Error('The server account is missing its saved starter or squad.');
    if (playMode === 'legacy') {
      account.characters[starter.id] ??= { level: 0, evolution: 1 };
      account.squad ??= [starter.id];
    }
    if (!selectedCharacter || !ownedCharacters(account).includes(selectedCharacter)) selectedCharacter = starter.id;
    fractalis = account.fractalis;
    walletError = '';
  } catch (error) {
    console.error('Could not load progression', error);
    account = null;
    fractalis = null;
    walletError = errorMessage(error);
  }
  const homeLeader = account && menuPage === 'home' ? account.squad?.[0] ?? starter.id : starter.id;
  const informationPage = ['team', 'character', 'squad', 'inventory', 'stores', 'conduit-store', 'conduit-upgrade', 'collections', 'archives', 'glossary', 'summon', 'special-banner-archive'].includes(menuPage);
  // Rebuilt screens (D-497) render kit markup straight into the stage; the rest stay in the legacy host.
  const migrated = migratedPages.has(menuPage);
  // The first run opens Story without a Play route; give it the current region's.
  if (menuPage === 'story' && playRouteFromHash(location.hash).category !== 'story') history.replaceState(null, '', `${location.pathname}${location.search}${storyEntryHash(account)}`);
  // A different Shop store counts as an arrival, so its offers settle in like a new screen's.
  const arrivalKey = menuPage === 'stores' ? `stores:${storeTab}` : menuPage === 'conduit-store' ? `conduit-store:${storeRarity === 'Calamitic'}` : menuPage;
  const arrive = arrivalKey !== lastRenderedPage;
  lastRenderedPage = arrivalKey;
  const dialogs = `<dialog id="settings-drawer" class="lk-dialog lk-drawer lk-settings" aria-labelledby="settings-heading">
    ${settingsPanel(motionPreference, bindings, speed, musicPreferences)}
    ${menuPage === 'battle' ? `<p class="lk-set-balance">${currencyIcon('fractalis')}<span>Prismatica <strong id="fractalis-balance">${fractalis ?? 'Unavailable'}</strong></span></p>` : ''}
    <p id="settings-error" class="lk-set-error" role="alert"></p>
  </dialog>
  ${menuPage === 'battle' ? '' : `<dialog id="max-level-dialog" class="information-modal lk-dialog lk-dialog-lg" aria-labelledby="max-level-heading">${dialogHead({ title: 'Max Level', id: 'max-level-heading', closeLabel: 'Max Level', closeAttrs: 'data-close-information' })}<div data-max-level-content></div><p data-max-level-error role="alert"></p></dialog>`}`;
  const chrome = menuPage === 'battle' ? null : { top: sanctuaryHeader(menuPage, fractalis, account?.lycalis ?? null, '', !migrated), rail: sanctuaryRail(menuPage), migrated, legacyDialogs: `${sanctuaryHelpDialog(menuPage)}${dialogs}` };
  const walletAlert = walletError ? '<p class="status" id="wallet-error" role="alert"></p>' : '';
  const screenHtml = menuPage === 'home'
    ? homeScreen(isStarterId(homeLeader) ? getStarter(homeLeader) : starter, account, playMode === 'online' && !!playerProfile, arrive)
    : menuPage === 'gameplay' || menuPage === 'story'
      ? playScreen(account, { route: playRouteFromHash(location.hash), arrive, eventAccess: eventAccess() })
      : menuPage === 'team' || menuPage === 'character' || menuPage === 'squad'
        ? teamScreen(account, teamState(), { arrive })
        : menuPage === 'summon' || menuPage === 'special-banner-archive'
          ? summonHub(account, menuPage === 'summon' ? selectedBanner : selectedBanner === 'standard' ? 'roses' : selectedBanner, eventAccess(), menuPage === 'special-banner-archive')
          : menuPage === 'inventory' ? inventoryHub(account, inventoryTab, inventoryExpanded, inventoryFilterState, arrive)
            : menuPage === 'stores' ? onlineStores(account, playerProfile, storeTab, marketMaterial, marketFrame, eventAccess(), arrive)
              : menuPage === 'conduit-store' ? conduitStore(account, storeConduit, storeRarity, arrive)
                : menuPage === 'conduit-upgrade' ? conduitUpgradeMenu(account, upgradeConduitSelection, arrive)
                  : menuPage === 'collections' || menuPage === 'archives' || menuPage === 'glossary' ? archives(account, menuPage === 'glossary' ? 'creatures' : 'characters', arrive)
                    : menuPage === 'profile' ? profileScreen()
                      : '';
  const sanctuary = migrated ? `${walletAlert}${screenHtml}` : `<section class="menu-screen sanctuary-content${informationPage ? ' info-surface' : ''}" data-menu-screen="${menuPage}">
    ${walletAlert}
    ${menuPage === 'home' ? screenHtml : menuContent(menuPage)}
  </section>${sanctuaryHelpDialog(menuPage)}`;
  frame(menuPage === 'battle' ? `${walletAlert}
    <div id="battle-root"></div>${dialogs}` : migrated ? sanctuary : `${sanctuary}${dialogs}`, menuPage === 'battle', menuPage !== 'battle', chrome);
  pendingMaxLevel = null;
  bindSquadLoadouts(app);
  app.querySelector(`[data-character-category="${characterCategory}"]`)?.setAttribute('aria-current', 'page');
  applyConduitSearch(app, conduitSearch);
  bindConduitLoadout(app, request => { void changeConduitLoadout(request); });
  if (menuPage === 'gameplay' || menuPage === 'story') {
    // The open activity's element takes over the living scene and the accent (D-498); the overview uses Play's own.
    const element = playSceneElement(app);
    sceneContext.focus(element ? { element } : null);
  }
  if (menuPage === 'team' || menuPage === 'character' || menuPage === 'squad') {
    // An open Element-Bearer's element takes over the living scene and the accent, as an activity does in Play.
    const element = teamSceneElement(app);
    sceneContext.focus(element ? { element } : null);
  }
  bindPlayNavigation(app, hash => {
    menuHistory.visit(menuSnapshot(), 'gameplay', true);
    menuPage = 'gameplay';
    history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
    renderMenu();
    focusHeading();
  });
  bindMachineLootFocus(app, async (rarity, id) => {
    account = playMode === 'online'
      ? (await performOnline({ kind: 'setMachineLootFocus', rarity, id })).account
      : setMachineLootFocus(gameStorage, rarity, id);
    return account;
  }, error => {
    console.error('Machines loot focus rejected', error);
    showError(errorMessage(error));
  });
  bindEnemyStrength(app);
  bindActivityDifficulties(app);
  bindStoryNavigation(app, account);
  bindProfileEditor(app, async edits => {
    if (playMode !== 'online' || !playerProfile) throw new Error('Your public profile is an online feature. Sign in to an online account to edit it.');
    if (edits.icon !== 'neutral' && !isStarterId(edits.icon) && !isProfilePictureId(edits.icon)) throw new Error('Choose a valid profile picture.');
    const frame = playerProfile.frame;
    if (frame !== 'default' && frame !== 'thin-outline' && frame !== 'double-outline' && frame !== 'corner-brackets') throw new Error('Choose a valid profile frame.');
    await performOnline({ kind: 'updateProfile', ...edits, icon: edits.icon, frame });
  }, error => {
    console.error('Profile update failed', error);
    showError(errorMessage(error));
  });
  if (playMode === 'online' && playerProfile && menuPage === 'profile' && profileTab === 'chats') {
    const identity = playerProfile.username;
    disposeFriendChat = bindFriendChat(app, chatUiState, () => socialDisplay?.friends ?? [], async (command, requestId) => {
      if (playMode !== 'online' || playerProfile?.username !== identity) throw new Error('Sign in again to use chats.');
      let response = await onlineChatTransport(command, requestId);
      if (!response.selected && chatUiState.selected && response.view.conversations.some(chat => chat.id === chatUiState.selected)) {
        response = await onlineChatTransport({ kind: 'read', conversationId: chatUiState.selected }, crypto.randomUUID());
      }
      if (playMode !== 'online' || playerProfile?.username !== identity) throw new Error('Your chat account changed. Open chats again.');
      if (command.kind === 'block' && socialDisplay) {
        socialDisplay = {
          friends: socialDisplay.friends.filter(peer => peer.userId !== command.userId),
          incoming: socialDisplay.incoming.filter(peer => peer.userId !== command.userId),
          outgoing: socialDisplay.outgoing.filter(peer => peer.userId !== command.userId),
        };
      }
      return response;
    }, error => showError(errorMessage(error)));
  }
  if (playMode === 'online' && playerProfile && (menuPage === 'profile' || menuPage === 'home')) {
    const identity = playerProfile.username;
    const calendarOptions = {
      identity, state: socialCalendarUiState, friends: () => socialDisplay?.friends ?? [],
      transport: async (command: SocialCalendarCommand, requestId?: string) => {
        if (gameStorage.active || playMode !== 'online' || playerProfile?.username !== identity) throw new Error('Sign in again to use attendance and mail.');
        if (onlineBusy || onlinePending || onlineCheckpointBusy) throw new Error('Finish or retry the pending online operation first.');
        onlineBusy = true;
        try {
          const result = await socialCalendarOperation(command, requestId);
          if (command.kind !== 'read') {
            try {
              const refreshed = await gameOperation({ kind: 'read' });
              if (playMode !== 'online' || playerProfile?.username !== identity) throw new Error('Your account changed. Sign in again to view the saved result.');
              applyOnline(refreshed, false);
            } catch (error) {
              throw new Error(`Your social/calendar action was saved, but the account refresh could not finish. Retry this same action to reload its saved result. ${errorMessage(error)}`);
            }
          }
          if (playMode !== 'online' || playerProfile?.username !== identity) throw new Error('Your account changed. Open attendance again.');
          updateHomeAttendance(app, result);
          return result;
        } finally { onlineBusy = false; }
      },
      onError: (message: string) => showError(message),
    };
    disposeSocialCalendar = bindSocialCalendar(app, calendarOptions);
    if (menuPage === 'home') {
      const attendance = app.querySelector<HTMLElement>('[data-home-attendance]');
      if (attendance) {
        attendance.querySelector('p')!.textContent = 'Loading your attendance from the server…';
        void calendarOptions.transport({ kind: 'read' }).catch(error => {
          if (!attendance.isConnected) return;
          const message = attendance.querySelector('p');
          if (message) {
            message.setAttribute('role', 'alert');
            message.textContent = `Attendance could not load. Open attendance to retry. ${errorMessage(error)}`;
          }
        });
      }
    }
  }
  bindInventory(app, (tab) => { inventoryTab = tab; }, (sections) => { inventoryExpanded = sections; }, (filters) => { inventoryFilterState = filters; });
  app.querySelectorAll<HTMLButtonElement>('[data-open-calamity-chest]').forEach(button => button.addEventListener('click', async () => {
    if (masterOpening || gameDialogPending() || onlineBusy || onlinePending) return;
    masterOpening = true;
    let saved = false;
    try {
      const id = button.dataset.openCalamityChest!;
      const { activity, tier } = parseCalamityChestId(id);
      const chest = calamityChest(activity, tier);
      const expectedCount = currentAccount().calamityChests?.[id] ?? 0;
      if (!expectedCount) throw new Error('This chest is no longer owned.');
      if (!await gameConfirm(`Open one ${chest.name}? One chest will be consumed and its actual contents saved. Owned: ${expectedCount}.`, { title: 'Open Calamity chest', confirmLabel: 'Open one chest' })) return;
      let reward;
      if (playMode === 'online') {
        const response = await performOnline({ kind: 'openCalamityChest', id, expectedCount });
        saved = true;
        if (!response.calamityOpening || response.calamityOpening.id !== id) throw new Error('The server omitted the saved chest receipt. Check Inventory.');
        reward = response.calamityOpening;
      } else {
        const result = openCalamityChest(gameStorage, id, expectedCount);
        account = result.account;
        reward = result.reward;
        saved = true;
      }
      renderMenu();
      await presentReward(calamityOpeningReward(id, reward));
      const focus = app.querySelector<HTMLButtonElement>('[data-open-calamity-chest]') ?? app.querySelector<HTMLElement>('h1');
      if (focus) {
        if (focus.tagName !== 'BUTTON') focus.tabIndex = -1;
        focus.focus({ preventScroll: true });
      }
    } catch (error) {
      console.error('Calamity chest opening failed', error);
      showError(`${saved ? 'Chest contents are saved, but their presentation could not complete. Check Inventory.' : playMode === 'online' && onlinePending ? 'The opening is awaiting confirmation. Retry the pending operation; do not open another chest.' : 'The chest was not opened.'} ${errorMessage(error)}`);
    } finally { masterOpening = false; }
  }));
  bindCaptureTabs(app, (tab) => { characterTab = tab; });
  app.querySelector<HTMLButtonElement>('[data-open-master-chest]')?.addEventListener('click', async () => {
    if (masterOpening || gameDialogPending()) return;
    masterOpening = true;
    let saved = false;
    try {
      const ids = await chooseMasterConduits(currentAccount());
      if (!ids?.length) return;
      const names = ids.map(id => getMasterConduit(id).name).join(', ');
      if (!await gameConfirm(`Open ${ids.length} Machine's Master Chest${ids.length === 1 ? '' : 'es'} for: ${names}? They will be unlocked, not equipped.`, {
        title: 'Open Master chests', confirmLabel: `Open ${ids.length} chest${ids.length === 1 ? '' : 's'}`,
      })) return;
      account = playMode === 'online'
        ? (await performOnline({ kind: 'openMasterChests', ids })).account
        : openMasterChests(gameStorage, ids);
      saved = true;
      const reward = masterRewards(ids, account);
      renderMenu();
      await presentReward(reward);
      app.querySelector<HTMLButtonElement>('[data-open-master-chest]')?.focus({ preventScroll: true });
    } catch (error) {
      console.error('Master chest opening failed', error);
      showError(`${saved ? 'Your Master is saved, but its presentation could not complete. Check Inventory.' : 'The chest was not opened.'} ${errorMessage(error)}`);
    } finally { masterOpening = false; }
  });
  bindCreatureGlossary(app, account?.conduitUpgrades);
  bindArchives(app);
  bindSquadPreview(app, account);
  filterTeamCollection(app, teamQuery);
  bindSummonRates(app);
  animateSummonHub(app);
  animateSocial(app);
  animateUnitWorkshop(app);
  bindConduitUpgrades(app, gameStorage, (updated) => { account = updated; refreshConduitMenu(); }, showError,
    playMode === 'online' ? async (id, expectedLevel) => (await performOnline({ kind: 'upgradeConduit', id, expectedLevel })).account : undefined,
    playMode === 'online' ? async expected => (await performOnline({ kind: 'maxConduit', expected })).account : undefined);
  app.querySelectorAll<HTMLSelectElement>('[data-battle-speed]').forEach((speedControl) => speedControl.addEventListener('change', (event) => {
    if (!(event.currentTarget instanceof HTMLSelectElement)) throw new Error('Battle speed control is missing.');
    const control = event.currentTarget;
    try {
      const selected = parseBattleSpeed(control.value);
      saveBattleSpeed(gameStorage, selected);
      speed = selected;
      applyBattleSpeed(speed);
      app.querySelectorAll<HTMLSelectElement>('[data-battle-speed]').forEach((select) => { select.value = String(speed); });
      app.querySelectorAll<HTMLButtonElement>('[data-battle-speed-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.battleSpeedChoice === String(speed))));
      speedError = '';
      showError([settingsError, hotkeyError].filter(Boolean).join(' '));
    } catch (error) {
      control.value = String(speed);
      console.error('Could not save Last Light battle speed', error);
      speedError = `Battle speed was not changed. ${errorMessage(error)}`;
      showError(speedError);
    }
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-battle-speed-choice]').forEach(button => button.addEventListener('click', () => {
    const control = app.querySelector<HTMLSelectElement>('#battle-speed');
    if (!control) throw new Error('Battle speed control is missing.');
    control.value = button.dataset.battleSpeedChoice ?? '';
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }));
  if (speedError) showError(speedError);
  app.querySelectorAll<HTMLButtonElement>('[data-menu-back]').forEach((button) => button.addEventListener('click', async () => {
    try { await backMenu(); }
    catch (error) { console.error('Back navigation failed', error); showError(errorMessage(error)); }
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-page]:not([data-page="conduit-store"]):not([data-page="conduit-upgrade"])').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const page = button.dataset.page;
        if (!isMenuPage(page)) throw new Error('Unknown menu page.');
        if (page === menuPage && !(page === 'team' && teamView !== 'menu')) return;
        // Entering a screen saves nothing, so a key entrance (Continue Story) lights on press (D-498).
        if (button.hasAttribute('data-lk-fx')) actionFx(button, { kick: .6 });
        await transitionActivity(async () => {
          if (page === 'profile' && playMode === 'online') await performOnline({ kind: 'read' });
          if (page === 'stores' && button.hasAttribute('data-market-cosmetics')) storeTab = 'cosmetics';
          if (page === 'stores' && button.hasAttribute('data-market-materials')) storeTab = 'materials';
          if (page === 'stores' && button.hasAttribute('data-market-devourers')) storeTab = 'event-devourers';
          if (page === 'battle' && menuPage !== 'battle') {
            if (!account) throw new Error('Progression save unavailable. Resolve the save error before battling.');
            await enterBattle({ kind: 'training' });
          }
          if (page !== 'battle' && menuPage === 'battle' && !await exitRadiantRun(true)) return;
          visitMenu(page);
          if (page === 'team' && !button.dataset.teamArea) teamView = 'menu';
          if (page === 'team' && button.dataset.teamArea) {
            const area = button.dataset.teamArea;
            if (area !== 'squad' && area !== 'bearers' && area !== 'creatures') throw new Error('Unknown Team area.');
            characterCategory = area;
            teamView = area === 'squad' ? button.hasAttribute('data-home-loadouts') ? 'loadouts' : 'formation'
              : area === 'creatures' ? button.dataset.teamCapture ? 'capture' : 'creatures'
                : button.dataset.teamCharacter ? 'detail' : 'bearers';
            if (button.dataset.teamCharacter) {
              const id = button.dataset.teamCharacter;
              if (!isStarterId(id) || !account || !ownedCharacters(account).includes(id)) throw new Error('Choose an owned Element-Bearer.');
              selectedCharacter = id;
            }
            if (button.dataset.teamCapture) {
              const id = button.dataset.teamCapture;
              if (!account?.capturedCharacters?.some((copy) => copy.instanceId === id)) throw new Error('Choose an owned captured Elemental-Devourer.');
              selectedCapture = id;
            }
          }
          if (page === 'gameplay' && button.hasAttribute('data-machine-activity')) history.replaceState(null, '', '#gameplay-machines');
          if (page === 'gameplay' && button.hasAttribute('data-training-activity')) history.replaceState(null, '', '#gameplay-adventure');
          if (page === 'gameplay' && button.hasAttribute('data-war-activity')) history.replaceState(null, '', '#gameplay-war');
          if (page === 'summon' && button.hasAttribute('data-rose-banner')) selectedBanner = 'roses';
          if (page === 'stores' && button.hasAttribute('data-cosmetic-store')) storeTab = 'cosmetics';
          renderMenu();
        });
      } catch (error) {
        console.error('Activity navigation failed', error);
        showError(errorMessage(error));
      }
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-story-stage]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const stage = Number(button.dataset.storyStage);
        storyEncounter(stage);
        const current = currentAccount();
        if (stage > unlockedStoryStage(current)) throw new Error('Complete the earlier Story stages first.');
        await transitionActivity(async () => {
          account = current;
          await enterBattle({ kind: 'story', stage });
          visitMenu('battle');
          renderMenu();
        });
      } catch (error) {
        console.error('Story entry rejected', error);
        showError(errorMessage(error));
      }
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-dungeon]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const element = button.dataset.dungeon;
        if (!isPlayableDungeon(element)) throw new Error('Unknown playable dungeon.');
        const stageControl = app.querySelector<HTMLSelectElement>(`[data-dungeon-stage="${element}"]`);
        if (!stageControl) throw new Error('Dungeon stage selection is missing.');
        const stage = Number(stageControl.value);
        const current = currentAccount();
        if (!Number.isInteger(stage) || stage < 1 || stage > unlockedStage(current, element)) throw new Error('Complete the earlier stages first.');
        await transitionActivity(async () => {
          account = current;
          await enterBattle({ kind: 'dungeon', element, stage });
          visitMenu('battle');
          renderMenu();
        });
      } catch (error) {
        console.error('Dungeon entry rejected', error);
        showError(errorMessage(error));
      }
    });
  });
  bindCalamityEntries(app, currentAccount, async (activity, tier) => {
    await transitionActivity(async () => {
      account = currentAccount();
      assertActivityAccess(account, { kind: 'calamity', activity, tier });
      await enterBattle({ kind: 'calamity', activity, tier });
      visitMenu('battle');
      renderMenu();
    });
  }, () => activityTransitionPending() || onlineBusy || onlinePending !== null, error => showError(errorMessage(error)));
  app.querySelectorAll<HTMLButtonElement>('[data-oblivion]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const stageControl = app.querySelector<HTMLSelectElement>('[data-oblivion-stage]');
        if (!stageControl) throw new Error('Gates of Oblivion floor selector is missing.');
        const stage = Number(stageControl.value);
        const current = currentAccount();
        if (!Number.isInteger(stage) || stage < 1 || stage > unlockedOblivionStage(current)) throw new Error('Complete the earlier Gates of Oblivion floors first.');
        assertActivityAccess(current, { kind: 'oblivion', stage });
        await transitionActivity(async () => {
          account = current;
          await enterBattle({ kind: 'oblivion', stage });
          visitMenu('battle');
          renderMenu();
        });
      } catch (error) { showError(errorMessage(error)); }
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-war]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const character = button.dataset.war;
        if (!isWarCharacter(character)) throw new Error('Unknown Elemental War challenger.');
        const control = app.querySelector<HTMLSelectElement>(`[data-war-stage="${character}"]`);
        if (!control) throw new Error('Elemental War stage selector is missing.');
        const stage = Number(control.value);
        const current = currentAccount();
        if (!Number.isInteger(stage) || stage < 1 || stage > unlockedWarStage(current, character)) throw new Error('Complete earlier Elemental War stages first.');
        await transitionActivity(async () => {
          account = current;
          await enterBattle({ kind: 'war', character, stage });
          visitMenu('battle');
          renderMenu();
        });
      } catch (error) {
        console.error('Elemental War entry rejected', error);
        showError(errorMessage(error));
      }
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-feature]').forEach((button) => {
    button.addEventListener('click', () => {
      showError(`${button.dataset.feature} is coming later. No units or currency have been changed.`, 'info');
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-infusion]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const mode = button.dataset.infusion;
        if (!isInfusionMode(mode)) throw new Error('Unknown infusion mode.');
        const control = app.querySelector<HTMLSelectElement>(`[data-infusion-stage="${mode}"]`);
        if (!control) throw new Error('Infusion stage selector is missing.');
        const stage = Number(control.value);
        const current = currentAccount();
        if (!Number.isInteger(stage) || stage < 1 || stage > unlockedInfusionStage(current, mode)) throw new Error('Complete earlier infusion stages first.');
        await transitionActivity(async () => {
          account = current;
          await enterBattle({ kind: 'infusion', mode, stage });
          visitMenu('battle');
          renderMenu();
        });
      } catch (error) {
        console.error('Infusion entry rejected', error);
        showError(errorMessage(error));
      }
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-character-tab], [data-character-section-tab]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const tab = button.dataset.characterTab ?? button.dataset.characterSectionTab;
        if (!tab || !isCharacterTab(tab)) throw new Error('Unknown character upgrade area.');
        if (tab === 'equipment' && app.querySelector('[data-character-tabs]')) {
          await openConduitPage();
          return;
        }
        if (app.querySelector('[data-character-tabs]')) {
          characterTab = tab;
          updateCharacterTab(app, getStarter(selectedCharacter ?? starter.id), tab, account);
          animateUnitWorkshop(app);
          if (matchMedia('(max-width: 1100px)').matches) {
            app.querySelector('#upgrade-heading')?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
          }
          return;
        }
        await transitionActivity(() => {
          characterTab = tab;
          visitMenu('character');
          renderMenu();
        });
        app.querySelector<HTMLElement>('#upgrade-heading')?.focus();
      } catch (error) {
        console.error('Character navigation failed', error);
        showError(errorMessage(error));
      }
    });
  });
  const drawer = app.querySelector<HTMLDialogElement>('#settings-drawer');
  if (!drawer) throw new Error('Settings drawer is missing.');
  app.querySelector('#open-settings')?.addEventListener('click', () => {
    if (activityTransitionPending() || app.querySelector('#battle-root')?.getAttribute('aria-busy') === 'true') return;
    battleView?.destroy();
    battleView = null;
    drawer.showModal();
    if (settingsError || hotkeyError) showError([settingsError, hotkeyError].filter(Boolean).join(' '));
  });
  const closeSettings = (): void => {
    drawer.close();
    if (menuPage === 'battle' && radiantSession) {
      radiantSession.setSettings(false);
      radiantView?.render();
      app.querySelector<HTMLButtonElement>('[data-radiant-settings]')?.focus();
      return;
    }
    app.querySelector<HTMLButtonElement>('#open-settings')?.focus();
  };
  app.querySelector('#close-settings')?.addEventListener('click', closeSettings);
  drawer.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSettings();
  });
  if (menuPage === 'battle') {
    const host = app.querySelector<HTMLElement>('#battle-root');
    if (!host) throw new Error('Battle host is missing.');
    try { mountRadiantBattle(host); }
    catch (error) { showError(errorMessage(error)); }
  }
  const walletStatus = app.querySelector('#wallet-error');
  updateProfileAvatar();
  if (playMode === 'online' && onlinePending && !onlineBusy) showError('The previous online operation has not been confirmed. Retry it before issuing another operation.');
  if (walletStatus) walletStatus.textContent = walletError;
  bindConduitPurchases();
  app.querySelectorAll<HTMLButtonElement>('[data-owned-character]').forEach((button) => {
    button.addEventListener('click', () => {
      try {
        const id = button.dataset.ownedCharacter;
        const current = currentAccount();
        if (!isStarterId(id) || !ownedCharacters(current).includes(id)) throw new Error('Choose an owned character.');
        selectedCharacter = id;
        visitMenu('character');
        renderMenu();
        app.querySelector<HTMLElement>('#upgrade-heading')?.focus();
      } catch (error) {
        console.error('Character selection failed', error);
        showError(errorMessage(error));
      }
    });
  });
  const squadForm = app.querySelector<HTMLFormElement>('#squad-form');
  if (account) bindCreatureBulkSale(app, account, async selections => {
    if (gameDialogPending()) return;
    let saved = false;
    try {
      const current = currentAccount();
      const offer = creatureBatchSaleOffer(current, selections);
      const payout = saleLabel(offer);
      const choices = offer.offers.map(entry => {
        const index = (current.capturedCharacters ?? []).findIndex(copy => copy.instanceId === entry.copy.instanceId) + 1;
        return `<li><b>${escapeDialogText(getCreature(entry.copy.creatureId).name)} · Copy ${index}</b><span>${escapeDialogText(saleLabel(entry))}</span></li>`;
      }).join('');
      const choice = await gameChoose(`Sell ${selections.length} copies?`, [
        { value: 'cancel', label: 'Cancel' }, { value: 'sell', label: `Sell ${selections.length} copies`, primary: true },
      ] as const, 'cancel', { title: 'Review Elemental-Devourer sale',
        messageHtml: `<p>Permanently remove these ${selections.length} copies? This cannot be undone.</p><ul class="creature-bulk-review">${choices}</ul>${itemShowcase(saleItems(offer), 'Total sale value')}` });
      if (choice !== 'sell') return;
      account = playMode === 'online'
        ? (await performOnline({ kind: 'sellCurrencyCreatures', selections })).account
        : sellCurrencyCreatures(gameStorage, selections);
      saved = true;
      if (selections.some(selection => selection.id === selectedCapture)) selectedCapture = undefined;
      renderMenu();
      const rarity = offer.offers.reduce<Rarity>((best, entry) => {
        const next = capturedRarity(entry.copy.creatureId);
        return rarities.indexOf(next) > rarities.indexOf(best) ? next : best;
      }, 'Common');
      await presentReward({ title: 'Sale complete', name: `${selections.length} Elemental-Devourers sold`,
        art: itemShowcase(saleItems(offer), 'Received'), details: `<p>${escapeDialogText(payout)} added to Inventory.</p>`,
        rarity, accent: '#fff', animationLabel: 'Releasing elemental echoes', savedLabel: 'Sale saved' });
      app.querySelector<HTMLButtonElement>('[data-bulk-sale-toggle]')?.focus({ preventScroll: true });
    } catch (cause) {
      console.error('Multi-select Elemental-Devourer sale failed', cause);
      showError(`${saved ? 'The sale was saved, but its presentation could not finish.'
        : playMode === 'online' && onlinePending ? 'The sale is awaiting confirmation. Retry the pending operation before selling again.'
          : 'The sale was not completed.'} ${errorMessage(cause)}`);
    }
  }, cause => {
    console.error('Multi-select sale selection failed', cause);
    showError(`Sale selection could not be updated. ${errorMessage(cause)}`);
  });
  app.querySelectorAll<HTMLButtonElement>('[data-sell-creature]').forEach((button) => button.addEventListener('click', async () => {
    try {
      const id = button.dataset.sellCreature;
      if (!id) throw new Error('Currency-farm copy is missing.');
      const saleOption = button.dataset.saleOption;
      const offer = creatureSaleOffer(currentAccount(), id, saleOption);
      if (offer.reasons.length) throw new Error(`Sale protected: ${offer.reasons.join(', ')}.`);
      const payout = saleLabel(offer);
      if (!await gameConfirm(`Permanently sell ${getCreature(offer.copy.creatureId).name} for ${payout}? This exact copy will be removed and cannot be restored.`, { title: 'Sell Elemental-Devourer', confirmLabel: 'Sell copy', danger: true })) return;
      account = playMode === 'online' ? (await performOnline({ kind: 'sellCurrencyCreature', id, ...(saleOption ? { saleOption } : {}) })).account : sellCurrencyCreature(gameStorage, id, saleOption);
      if (selectedCapture === id) {
        selectedCapture = undefined;
        teamView = 'creatures';
        characterCategory = 'creatures';
      }
      renderMenu();
      const status = app.querySelector('#character-lock-result');
      if (status) status.textContent = `Elemental-Devourer sold · +${payout}.`;
    } catch (error) {
      console.error('Currency-farm Elemental-Devourer sale rejected', error);
      showError(`Elemental-Devourer was not sold. ${errorMessage(error)}`);
    }
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-level-capture]').forEach((button) => button.addEventListener('click', async () => {
    let saved = false;
    try {
      const id = button.dataset.levelCapture;
      if (!id) throw new Error('Captured Elemental-Devourer is missing.');
      if (!await gameConfirm('Spend the listed Prismatica and materials to level up this captured copy?', { title: 'Level up Elemental-Devourer', confirmLabel: 'Level up' })) return;
      const expectedLevel = Number(button.dataset.expectedLevel);
      const before = structuredClone(currentAccount());
      account = playMode === 'online' ? (await performOnline({ kind: 'levelCaptured', id, expectedLevel })).account : levelCapturedCharacter(gameStorage, id, expectedLevel);
      saved = true;
      const after = account;
      renderMenu();
      await presentUpgrade(before, after, id, 'level');
    } catch (error) {
      console.error('Captured Elemental-Devourer level rejected', error);
      showError(`${saved ? 'Level is saved, but its presentation could not complete.' : 'Level was not changed.'} ${errorMessage(error)}`);
    }
  }));
  app.querySelectorAll<HTMLButtonElement>('[data-character-lock]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const id = button.dataset.characterLock;
        const value = button.dataset.lockValue;
        if (!id || (value !== 'true' && value !== 'false')) throw new Error('Invalid character lock control.');
        account = playMode === 'online' ? (await performOnline({ kind: 'setCharacterLock', id, locked: value === 'true' })).account : setCharacterLock(gameStorage, id, value === 'true');
        renderMenu();
        const result = app.querySelector('#character-lock-result');
        if (!result) throw new Error('Character lock status is missing.');
        result.textContent = value === 'true' ? 'Character locked.' : 'Character unlocked.';
      } catch (error) {
        console.error('Character lock update rejected', error);
        showError(`Character lock was not changed. ${errorMessage(error)}`);
      }
    });
  });
  squadForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const ids = squadSelectionFromForm(new FormData(squadForm), currentAccount());
      account = playMode === 'online' ? (await performOnline({ kind: 'setSquad', ids })).account : setSquad(gameStorage, ids);
      renderMenu();
      const status = app.querySelector('#squad-result');
      if (!status) throw new Error('Squad status region is missing.');
      status.textContent = 'Squad saved.';
    } catch (error) {
      console.error('Squad update rejected', error);
      showError(`Squad was not changed. ${errorMessage(error)}`);
    }
  });
  app.querySelector<HTMLButtonElement>('#summon-character')?.addEventListener('click', async () => {
    if (gameDialogPending()) return;
    let saved = false;
    try {
      const banner = getSummonBanner(selectedBanner);
      if (banner.id === 'roses') assertTimedEventAccess();
      if (!await gameConfirm(`Spend ${banner.cost} Null-Prismatica for one ${banner.name} draw? See Rates & Information for odds and reward rules.`, { title: banner.name, confirmLabel: 'Summon' })) return;
      const result = playMode === 'online' ? (await performOnline({ kind: 'summon', bannerId: banner.id })).summon : summonCharacter(gameStorage, Math.random, banner.id);
      if (!result) throw new Error('The server did not return the saved summon receipt.');
      saved = true;
      account = result.account;
      renderMenu();
      const status = app.querySelector('#summon-result');
      if (!status) throw new Error('Summon status is missing.');
      const form = result.copy ? capturedProgress(result.copy).tier + 1 : 1;
      const name = result.materials ? `${result.materials.amount} ${materialName(result.materials.id)}`
        : result.copy ? `${getCreature(result.copy.creatureId).name} Elemental-Devourer · ${evolutionRarity(form)} · ${form}-star · Lv.${result.copy.level}`
        : result.entry.kind === 'character' ? `${characterName(result.entry.id)} · New Element-Bearer · Common · ${result.entry.stars}-star · Lv.0` : '';
      if (!name) throw new Error('Summon reward identity is missing.');
      status.textContent = `${result.duplicate ? 'Owned EB converted: ' : 'Received: '}${name}. ${banner.cost} Null-Prismatica spent.${result.guarantee !== 'none' ? ` Pity: ${result.guarantee}.` : ''}${result.bonusConduit ? ` Bonus: ${getConduit(result.bonusConduit).name} · Legendary Conduit. Not auto-equipped.` : ''}`;
      await presentReward(summonReward(result, banner.id));
      app.querySelector<HTMLButtonElement>('#summon-character')?.focus({ preventScroll: true });
    } catch (error) {
      console.error('Summoning rejected', error);
      showError(`${saved ? 'Your summon reward is saved, but its presentation could not complete. Check Team and Inventory.' : 'Summoning was not completed.'} ${errorMessage(error)}`);
    }
  });
  app.querySelector<HTMLButtonElement>('#summon-ten')?.addEventListener('click', async () => {
    if (gameDialogPending()) return;
    let saved = false;
    try {
      const banner = getSummonBanner(selectedBanner);
      if (banner.id === 'roses') assertTimedEventAccess();
      const cost = banner.cost * multiSummonCount;
      if (!await gameConfirm(`Spend ${cost} Null-Prismatica for ten ${banner.name} draws? Each draw uses the normal odds, pity and bonus rules. See Rates & Information.`, { title: banner.name, confirmLabel: 'Summon 10-Pull' })) return;
      let result: { account: Account; draws: SummonDraw[] };
      if (playMode === 'online') {
        const response = await performOnline({ kind: 'summonTen', bannerId: banner.id });
        if (!response.summons) throw new Error('The server did not return the saved 10-pull receipt.');
        result = { account: response.account, draws: response.summons };
      } else result = summonCharacters(gameStorage, Math.random, banner.id, multiSummonCount);
      saved = true;
      account = result.account;
      renderMenu();
      const status = app.querySelector('#summon-result');
      if (!status) throw new Error('Summon status is missing.');
      const characters = result.draws.filter(draw => draw.entry.kind === 'character' && !draw.duplicate).length;
      status.textContent = `10-Pull saved: ${characters} new Element-Bearer${characters === 1 ? '' : 's'}, ${multiSummonCount - characters} material bundle${multiSummonCount - characters === 1 ? '' : 's'}. ${cost} Null-Prismatica spent.`;
      await presentReward(summonTenReward(result.account, result.draws, banner.id));
      app.querySelector<HTMLButtonElement>('#summon-ten')?.focus({ preventScroll: true });
    } catch (error) {
      console.error('10-pull summoning rejected', error);
      showError(`${saved ? 'Your 10-pull rewards are saved, but their presentation could not complete. Check Team and Inventory.' : 'The 10-pull was not completed. Nothing was spent.'} ${errorMessage(error)}`);
    }
  });
  const musicVolume = app.querySelector<HTMLInputElement>('#music-volume');
  const musicMuted = app.querySelector<HTMLInputElement>('#music-muted');
  const saveMusic = (): void => {
    if (!musicVolume || !musicMuted) throw new Error('Music settings controls are missing.');
    try {
      const next = { volume: Number(musicVolume.value), muted: musicMuted.checked };
      saveMusicPreferences(preferencesStorage, next);
      musicPreferences = next;
      music.configure(next);
      musicSettingsError = '';
    } catch (error) {
      console.error('Could not save Last Light music settings', error);
      musicVolume.value = String(musicPreferences.volume);
      musicMuted.checked = musicPreferences.muted;
      musicSettingsError = `Music settings were not changed. ${errorMessage(error)}`;
      showError(musicSettingsError);
    }
    const output = app.querySelector<HTMLOutputElement>('#music-volume-value');
    if (output) output.value = `${musicPreferences.volume}%`;
  };
  musicVolume?.addEventListener('input', saveMusic);
  musicMuted?.addEventListener('change', saveMusic);
  if (musicSettingsError) showError(musicSettingsError);
  const settingsForm = app.querySelector<HTMLFormElement>('#settings-form');
  settingsForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = new FormData(settingsForm).get('motion');
    if (value !== 'system' && value !== 'reduced') throw new Error('Invalid motion option.');
    try {
      saveMotion(gameStorage, value);
      motionPreference = value;
      applyMotion(value);
      settingsError = '';
      showError(hotkeyError);
      const message = app.querySelector('#settings-result');
      if (!message) throw new Error('Settings result region is missing.');
      message.textContent = 'Motion preference saved.';
    } catch (error) {
      console.error('Could not save Last Light settings', error);
      showError(`Settings were not saved. ${errorMessage(error)}`);
    }
  });
  const hotkeyForm = app.querySelector<HTMLFormElement>('#hotkey-form');
  hotkeyForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const hotkeyResult = app.querySelector('#hotkey-result');
    if (!hotkeyResult) throw new Error('Hotkey result region is missing.');
    hotkeyResult.textContent = '';
    const candidate: Record<string, FormDataEntryValue> = {};
    const form = new FormData(hotkeyForm);
    for (const [command] of commands) {
      const value = form.get(command);
      if (value === null) throw new Error('A hotkey field is missing.');
      candidate[command] = value;
    }
    try {
      const validated = validateBindings(candidate);
      saveBindings(gameStorage, validated);
      bindings = validated;
      hotkeyError = '';
      showError(settingsError);
      const result = app.querySelector('#hotkey-result');
      if (!result) throw new Error('Hotkey result region is missing.');
      result.textContent = 'Selection keys saved.';
    } catch (error) {
      console.error('Could not save battle hotkeys', error);
      showError(`Hotkeys were not changed. ${errorMessage(error)}`);
    }
  });
  app.querySelector('#return-title')?.addEventListener('click', async () => {
    if (gameDialogPending()) return;
    try {
      if (menuPage === 'battle' && !await exitRadiantRun(true)) return;
      disposeRadiantBattle();
      battleView?.destroy();
      battleView = null;
      battleSession = null;
      disposeRadiantBattle();
      drawer.close();
      menuHistory.clear();
      resetConduitLoadoutView();
      menuPage = 'home';
      inventoryTab = 'materials';
      inventoryExpanded = { ...defaultInventorySections };
      inventoryFilterState = { ...defaultInventoryFilters };
      journey.screen = 'title';
      render();
      app.querySelector<HTMLButtonElement>('#enter')?.focus();
    } catch (error) {
      console.error('Could not return to title', error);
      showError(`Could not leave this screen. ${errorMessage(error)}`);
    }
  });
}

/** Team's in-memory view (D-498 step N6). A sold or otherwise removed copy (including one restored from Back
 * history) returns to the Elemental-Devourer list. */
function teamState(): ReferenceTeamState {
  if (!journey.profile) throw new Error('A saved Element-Bearer is required.');
  if ((teamView === 'capture' || teamView === 'capture-conduits') && !account?.capturedCharacters?.some(copy => copy.instanceId === selectedCapture)) {
    teamView = 'creatures';
    selectedCapture = undefined;
  }
  return { view: teamView, selected: selectedCharacter ?? getStarter(journey.profile.starterId).id, capture: selectedCapture, element: teamElement, sort: teamSort, query: teamQuery, tab: characterTab };
}

/** Social (D-498 step N8b). The isolated workspace and the debug profile have no online account, so they say so. */
function profileScreen(): string {
  const unavailable = (title: string, flavour: string, copy: string, label: string) => kitScreen({ page: 'profile', title, flavour,
    body: kitPanel(`<div class="lk-copy">${copy}</div>${kitButton({ label, attrs: 'data-exit-debug' })}`, { title: 'Online account required' }) });
  if (menuWorkspace) return unavailable('Social', 'Friends, chat, attendance and mail need a signed-in online account.',
    '<p>Friends, chat, attendance, gifts, mail and public profile editing require a signed-in online account. They are unavailable in this isolated local workspace; no real account is accessed.</p><p>Local gameplay and settings use the temporary test save. Resetting or reloading discards only this test session.</p>', 'Reset test save');
  if (gameStorage.active) return unavailable('Debug Player info', 'This test profile lives only in memory.',
    '<p>Real save-data management and online accounts are disabled here.</p><p>Exit debug or reload to return to your real progress.</p>', 'Exit debug');
  return viewedFriend ? friendProfileScreen(viewedFriend.account, { ...viewedFriend.profile, userId: viewedFriend.userId })
    : onlineProfile(account, playerProfile, socialDisplay, profileTab, friendRequestTab);
}

function menuContent(page: Exclude<MenuPage, 'home'> | 'settings'): string {
  if (!journey.profile) throw new Error('A saved Element-Bearer is required.');
  const starter = getStarter(journey.profile.starterId);
  if (page === 'battle') return '<div id="battle-root"></div>';
  return settingsPanel(motionPreference, bindings, speed, musicPreferences);
}

function render(): void {
  syncAutosave();
  if (playerInfoOpen) renderPlayerInfo();
  else if (journey.screen === 'title') renderTitle();
  else if (journey.screen === 'selection') renderSelection();
  else renderMenu();
}

function bindConduitPurchases(): void {
  app.querySelectorAll<HTMLButtonElement>('[data-buy-conduit]').forEach(button => {
    button.addEventListener('click', async () => {
      let saved = false;
      try {
        if (button.disabled) return;
        const id = button.dataset.buyConduit;
        if (!isConduitId(id)) throw new Error('Unknown Conduit.');
        const conduit = getConduit(id);
        const current = currentAccount();
        const cost = isCalamiticConduitId(id) ? `${calamiticTokenPrice} Calamitic Tokens` : `${conduit.price} Prismatica`;
        const host = isCalamiticConduitId(id) ? 'sarev' : 'torven';
        if (!await gameConfirm(`Buy one ${conduit.name} for ${cost}? ${conduitEffect(conduit, current.conduitUpgrades?.[id])} when equipped. One owned copy unlocks it for every character; extra copies add no equipment benefit.`, { title: 'Purchase Conduit', confirmLabel: 'Buy one' })) {
          setShopHostLine(app, host, 'cancel');
          return;
        }
        account = playMode === 'online' ? (await performOnline({ kind: 'purchaseConduit', id })).account : purchaseConduit(gameStorage, id);
        saved = true;
        refreshConduitMenu();
        setShopHostLine(app, host, 'saved');
        const result = app.querySelector('#conduit-purchase-result');
        if (!result) throw new Error('Conduit purchase status is missing.');
        result.textContent = `${conduit.name} purchased. Owned ${account.conduits?.[id]}.`;
        await presentReward(conduitReward(id, account, 'Conduit acquired', `${cost} spent`));
        app.querySelector<HTMLButtonElement>(`[data-buy-conduit="${id}"]`)?.focus({ preventScroll: true });
      } catch (error) {
        console.error('Conduit purchase rejected', error);
        showError(`${saved ? 'Conduit purchased and saved, but its presentation could not complete. Check Inventory.' : 'Conduit purchase was not completed.'} ${errorMessage(error)}`);
      }
    });
  });
}

function refreshConduitMenu(): void {
  if (menuPage === 'conduit-store') {
    updateConduitStore(app, account, storeConduit, storeRarity);
    bindConduitPurchases();
  } else if (menuPage === 'conduit-upgrade') {
    updateConduitUpgradeMenu(app, account, upgradeConduitSelection);
    bindConduitUpgrades(app, gameStorage, updated => { account = updated; refreshConduitMenu(); }, showError,
      playMode === 'online' ? async (id, expectedLevel) => (await performOnline({ kind: 'upgradeConduit', id, expectedLevel })).account : undefined,
      playMode === 'online' ? async expected => (await performOnline({ kind: 'maxConduit', expected })).account : undefined);
  } else throw new Error('No active Conduit menu to update.');
  animateUnitWorkshop(app);
  if (account) {
    const main = app.querySelector('#fractalis-balance');
    const premium = app.querySelector('#lycalis-balance');
    if (main) main.textContent = String(account.fractalis);
    if (premium) premium.textContent = String(account.lycalis);
  }
}

app.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-profile-tab], [data-copy-username], [data-copy-profile], [data-message-friend]');
  if (!button || button.disabled) return;
  try {
    if (button.dataset.copyUsername || button.dataset.copyProfile) {
      await navigator.clipboard.writeText(button.dataset.copyUsername ?? button.dataset.copyProfile!);
      button.textContent = 'Copied';
    } else {
      viewedFriend = null;
      const tab = button.dataset.messageFriend ? 'chats' : button.dataset.profileTab;
      if (button.dataset.messageFriend) {
        if (chatUiState.retry) throw new Error('Retry your pending chat action before starting another message.');
        chatUiState.openPeer = button.dataset.messageFriend;
      }
      if (tab !== 'info' && tab !== 'friends' && tab !== 'chats') throw new Error('Unknown profile view.');
      profileTab = tab;
      renderMenu();
    }
  } catch (error) {
    console.error('Profile control failed', error);
    showError(errorMessage(error));
  }
});

let friendProfileLoading = false;
app.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const open = event.target.closest<HTMLButtonElement>('[data-view-friend-profile]');
  const close = event.target.closest<HTMLButtonElement>('[data-close-friend-profile]');
  if (close) {
    viewedFriend = null;
    profileTab = 'friends';
    renderMenu();
    return;
  }
  if (!open || open.disabled || friendProfileLoading) return;
  const label = open.textContent;
  friendProfileLoading = true;
  open.disabled = true;
  open.textContent = 'Loading…';
  try {
    if (playMode !== 'online') throw new Error('Sign in to view friend profiles.');
    viewedFriend = await friendProfile(open.dataset.viewFriendProfile ?? '');
    renderMenu();
    app.querySelector<HTMLElement>('[data-menu-screen="profile"] .lk-title')?.focus({ preventScroll: true });
  } catch (error) {
    console.error('Friend profile failed', error);
    open.disabled = false;
    open.textContent = label;
    showError(errorMessage(error));
  } finally {
    friendProfileLoading = false;
  }
});

app.addEventListener('input', event => {
  if (!(event.target instanceof HTMLInputElement) || !event.target.hasAttribute('data-friend-search')) return;
  const query = event.target.value.trim().toLowerCase();
  app.querySelectorAll<HTMLElement>('[data-friend-name]').forEach(entry => {
    entry.hidden = !entry.dataset.friendName?.includes(query);
  });
  const empty = app.querySelector<HTMLElement>('[data-friend-no-match]');
  if (empty) empty.hidden = !query || !!app.querySelector('[data-friend-name]:not([hidden])');
});

app.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-browse-profile-pictures]')) return;
    void (async () => {
      if (!account || !playerProfile || playMode !== 'online') throw new Error('Sign in to choose a profile picture.');
      const picker = app.querySelector<HTMLSelectElement>('[data-profile-icon-picker]');
      if (!picker) throw new Error('Profile editor is unavailable.');
      const selected = await chooseProfilePicture(account, playerProfile.icon);
      if (!selected) return;
      if (!picker.isConnected || !playerProfile || playMode !== 'online') throw new Error('Profile editor changed. Open it again to select your picture.');
      picker.value = selected;
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    })().catch(error => { console.error('Profile picture selection failed', error); showError(errorMessage(error)); });
});

app.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-store-conduit], [data-store-rarity], [data-select-upgrade-conduit]');
  if (!button || button.disabled) return;
  if (button.getAttribute('aria-pressed') === 'true' || button.classList.contains('is-selected')) return;
  const id = button.dataset.storeConduit ?? button.dataset.selectUpgradeConduit;
  if (id && !isConduitId(id)) { showError('Unknown Conduit selection.'); return; }
  if (button.hasAttribute('data-store-rarity')) storeRarity = button.dataset.storeRarity ?? '';
  else if (button.dataset.storeConduit) storeConduit = id;
  else upgradeConduitSelection = id;
  try {
    // Switching store from the strip draws the other store whole, so its links are bound and it arrives like a screen.
    if (button.closest('.lk-store-strip')) renderMenu();
    else refreshConduitMenu();
    if (id) setShopHostLine(app, menuPage === 'conduit-upgrade' ? 'edda' : storeRarity === 'Calamitic' ? 'sarev' : 'torven', 'inspect');
    if (id && isConduitId(id)) {
      const target = app.querySelector<HTMLElement>('[data-store-hero], [data-upgrade-hero]');
      if (target) rarityFeedback(target, getConduit(id).rarity);
    }
  }
  catch (error) { console.error('Conduit selection failed', error); showError(errorMessage(error)); }
});

app.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-team-view], [data-team-detail], [data-team-capture-detail], [data-team-element], [data-make-leader]');
  if (!button || button.disabled || activityTransitionPending()) return;
  try {
    if (!account) throw new Error('Team is unavailable. Resolve the account error.');
    if (button.dataset.makeLeader) {
      const id = button.dataset.makeLeader;
      const squad = equippedSquad(account);
      if (!squad.includes(id)) throw new Error('Only a saved squad member can become the leader.');
      const reordered = [id, ...squad.filter(member => member !== id)];
      account = playMode === 'online' ? (await performOnline({ kind: 'setSquad', ids: reordered })).account : setSquad(gameStorage, reordered);
      renderMenu();
      return;
    }
    await transitionActivity(() => {
      if (menuPage !== 'team') visitMenu('team');
      else if (!button.hasAttribute('data-team-element')) menuHistory.visit(menuSnapshot(), 'team', true);
      const loadout = button.dataset.teamTab === 'equipment';
      const selectionTab = teamView === 'bearers' ? characterTab : 'overview';
      characterTab = 'overview';
      if (button.hasAttribute('data-team-element')) {
        teamElement = button.dataset.teamElement ?? '';
        teamView = button.closest('[data-team-collection="creatures"]') ? 'creatures' : 'bearers';
        if (teamView === 'bearers') characterTab = selectionTab;
      } else if (button.dataset.teamDetail) {
        const id = button.dataset.teamDetail;
        if (!isStarterId(id) || !account?.characters[id]) throw new Error('Choose an owned Element-Bearer.');
        selectedCharacter = id;
        teamView = loadout || selectionTab === 'equipment' ? 'conduits' : 'detail';
        if (selectionTab === 'upgrade-0' || selectionTab === 'upgrade-1') characterTab = selectionTab;
      } else if (button.dataset.teamCaptureDetail) {
        const id = button.dataset.teamCaptureDetail;
        if (!account?.capturedCharacters?.some(copy => copy.instanceId === id)) throw new Error('Choose an owned captured Elemental-Devourer.');
        selectedCapture = id;
        teamView = loadout ? 'capture-conduits' : 'capture';
      } else {
        const view = button.dataset.teamView;
        if (view !== 'detail' && view !== 'bearers' && view !== 'creatures' && view !== 'capture' && view !== 'formation' && view !== 'loadouts' && view !== 'menu') throw new Error('Unknown Team view.');
        teamView = view;
        const tab = button.dataset.workspaceTab;
        if (tab === 'upgrade-0' || tab === 'upgrade-1' || tab === 'equipment') characterTab = tab;
      }
      characterCategory = teamView === 'formation' ? 'squad' : teamView === 'creatures' || teamView === 'capture' || teamView === 'capture-conduits' ? 'creatures' : 'bearers';
      renderMenu();
    });
  } catch (error) {
    console.error('Team operation failed', error);
    showError(errorMessage(error));
  }
});

app.addEventListener('change', event => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.hasAttribute('data-team-sort')) return;
  const sort = event.target.value;
  if (sort !== 'level' && sort !== 'name' && sort !== 'element') {
    showError('Unknown collection sorting option.');
    return;
  }
  teamSort = sort;
  renderMenu();
});
app.addEventListener('input', event => {
  if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-team-search]')) return;
  teamQuery = event.target.value;
  filterTeamCollection(app, teamQuery);
});

function offlineSaveChanged(change: OfflineChange): void {
  if (playMode === 'online') {
    if (playerInfoOpen) renderPlayerInfo();
    else renderMenu();
    showError(change === 'loaded' ? 'Offline save loaded. Your online progress is unchanged.' : 'Offline save deleted. Your online progress is unchanged.', 'success');
    return;
  }
  const fromMenu = journey.screen === 'menu';
  battleView?.destroy();
  battleView = null;
  battleSession = null;
  disposeRadiantBattle();
  journey.profile = null;
  journey.screen = 'title';
  menuHistory.clear();
  resetConduitLoadoutView();
  if (change === 'loaded') {
    if (fromMenu) {
      journey.enter(gameStorage);
      menuPage = 'profile';
      profileTab = 'info';
    } else playerInfoOpen = true;
    render();
    showError('Offline save loaded.', 'success');
  } else {
    playerInfoOpen = true;
    render();
    showError('Offline save data deleted. Online account data is unchanged.', 'success');
  }
}

app.addEventListener('offline-save-changed', event => {
  if (!(event instanceof CustomEvent) || (event.detail !== 'loaded' && event.detail !== 'deleted')) {
    throw new Error('Offline save presentation returned an invalid change.');
  }
  offlineSaveChanged(event.detail);
});

app.addEventListener('change', async event => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.hasAttribute('data-master-equipment')) return;
  const select = event.target;
  const character = select.dataset.masterEquipment;
  try {
    if (!isStarterId(character) || (select.value && !isMasterConduitId(select.value))) throw new Error('Invalid Master equipment selection.');
    const id = isMasterConduitId(select.value) ? select.value : null;
    account = playMode === 'online' ? (await performOnline({ kind: 'equipMasterConduit', character, conduit: id })).account : equipMasterConduit(gameStorage, character, id);
    refreshLoadout(character);
    const refreshedMasterSelect = app.querySelector<HTMLSelectElement>(`select[data-master-equipment="${character}"]`);
    const masterTrigger = refreshedMasterSelect?.previousElementSibling;
    if (masterTrigger instanceof HTMLButtonElement && !masterTrigger.disabled) masterTrigger.focus({ preventScroll: true });
    if (id) {
      const target = app.querySelector<HTMLElement>(`[data-character-equipment="${character}"] [data-loadout-master]`);
      if (target) equipSparkle(target, 'Omnic');
      const status = app.querySelector('#conduit-equipment-result');
      if (status) status.textContent = `${getMasterConduit(id).name} equipped.`;
      equipBanner(getMasterConduit(id).name, 'Omnic', true);
    }
  } catch (error) {
    console.error('Master equipment rejected', error);
    if (account && isStarterId(character)) refreshLoadout(character);
    showError(`Master equipment was not changed. ${errorMessage(error)}`);
  }
});

app.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('[data-open-player-info]')) openPlayerInfo();
});
app.addEventListener('player-account-open', () => openOnlineAccount(() => enterOnline()));
app.addEventListener('online-save-ready', () => {
  void enterOnline(true).catch(error => { console.error('Could not open online progress', error); showError(errorMessage(error)); });
});

app.addEventListener('click', async event => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-retry-online]')) return;
  try {
    if (!onlinePending) throw new Error('There is no pending operation.');
    const operation = onlinePending.operation;
    const previousCopies = operation.kind === 'purchaseEventDevourer'
      ? new Set(currentAccount().capturedCharacters?.map(copy => copy.instanceId)) : null;
    const response = await performOnline(operation);
    if (response.starterId) {
      journey.profile = { version: 1, starterId: response.starterId };
      journey.screen = 'menu';
    }
    battleSession = response.session;
    if (response.session && menuPage !== 'battle') visitMenu('battle');
    if (operation.kind === 'quit' && menuPage === 'battle') await backMenu();
    else render();
    showError('The previous operation is confirmed and saved.', 'success');
    if (response.summon && operation.kind === 'summon') await presentReward(summonReward(response.summon, operation.bannerId));
    if (response.summons && operation.kind === 'summonTen') await presentReward(summonTenReward(response.account, response.summons, operation.bannerId));
    if (response.calamityOpening && operation.kind === 'openCalamityChest') await presentReward(calamityOpeningReward(operation.id, response.calamityOpening));
    if (operation.kind === 'purchaseEventDevourer' && previousCopies) {
      try { await presentSavedEventDevourer(app, operation.id, response.account, previousCopies, showError); }
      catch (error) {
        console.error('Saved Event Elemental-Devourer reveal failed', error);
        showError(`Purchase saved, but its presentation could not complete. ${errorMessage(error)}`);
      }
    }
  } catch (error) {
    console.error('Pending online operation retry failed', error);
    showError(errorMessage(error));
  }
});

bindEventDevourerPurchases(app, {
  online: () => eventAccess().online,
  account: currentAccount,
  purchase: async id => (await performOnline({ kind: 'purchaseEventDevourer', id })).account,
  refresh: renderMenu,
  report: showError,
  errorMessage,
});

app.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-store-tab], [data-market-category], [data-market-material], [data-market-frame], [data-buy-material], [data-buy-frame], [data-equip-frame], [data-open-online-account], [data-online-signout]');
  if (!button || button.disabled) return;
  try {
    if (button.hasAttribute('data-open-online-account')) {
      openOnlineAccount(enterOnline);
      return;
    }
    if (button.dataset.storeTab) {
      const tab = button.dataset.storeTab;
      if (tab !== 'materials' && tab !== 'cosmetics' && tab !== 'event-devourers') throw new Error('Unknown store.');
      storeTab = tab;
      renderMenu();
      return;
    }
    if (button.dataset.marketCategory) {
      const category = button.dataset.marketCategory;
      if (category !== 'normal' && category !== 'event') throw new Error('Unknown material category.');
      if (exchangeCategory(marketMaterial) !== category) marketMaterial = exchangeProducts.find(entry => entry.category === category)!.id;
      renderMenu();
      return;
    }
    if (button.dataset.marketMaterial || button.dataset.marketFrame) {
      if (button.dataset.marketMaterial) marketMaterial = button.dataset.marketMaterial;
      if (button.dataset.marketFrame) marketFrame = button.dataset.marketFrame;
      renderMenu();
      setShopHostLine(app, button.dataset.marketFrame ? 'veylin' : 'mirel', 'inspect');
      return;
    }
    if (button.dataset.buyMaterial) {
      if (gameDialogPending()) return;
      const product = exchangeProduct(button.dataset.buyMaterial);
      const quantity = Number(button.dataset.quantity);
      if (!isExchangeQuantity(quantity)) throw new Error('Choose a valid material quantity.');
      const name = materialName(product.materialId);
      const cost = (product.price * quantity).toLocaleString('en-US');
      const noEventBearer = !(product.restrictedTo ?? []).some(name => Object.entries(currentAccount().characters)
        .some(([id, progress]) => progress && isStarterId(id) && getStarter(id).name === name));
      if (product.category === 'event' && noEventBearer) {
        if (!await gameConfirm(eventMaterialWarning(product, quantity), { title: 'Event warning', confirmLabel: 'Purchase' })) {
          setShopHostLine(app, 'mirel', 'cancel');
          return;
        }
      } else if (eventMaterialWarningRequired(product, !noEventBearer, eventMaterialWarningHidden(gameStorage))) {
        const choice = await gameChoose(eventMaterialWarning(product, quantity), [
          { value: 'hide', label: 'Do not show again' }, { value: 'back', label: 'Back' },
          { value: 'purchase', label: 'Purchase', primary: true },
        ] as const, 'back', { title: 'Event materials only' });
        if (choice === 'hide') {
          hideEventMaterialWarning(gameStorage);
          setShopHostLine(app, 'mirel', 'cancel');
          showError('Event material warnings hidden. Nothing was purchased.', 'info');
          return;
        }
        if (choice !== 'purchase') {
          setShopHostLine(app, 'mirel', 'cancel');
          return;
        }
      } else if (!await gameConfirm(`Buy ${quantity} ${name} for ${cost} Prismatica?`, { title: 'Material Exchange', confirmLabel: 'Buy materials' })) {
        setShopHostLine(app, 'mirel', 'cancel');
        return;
      }
      if (playMode === 'online') await performOnline({ kind: 'purchaseMaterial', element: product.id, quantity });
      else account = purchaseExchangeMaterial(gameStorage, product.id, quantity);
      renderMenu();
      setShopHostLine(app, 'mirel', 'saved');
      showError(`${quantity} ${name} purchased and saved.`, 'success');
      return;
    }
    if (playMode !== 'online' || !playerProfile) throw new Error('Profile frames are an online profile feature. Sign in to an online account to buy or equip them.');
    if (button.hasAttribute('data-online-signout')) {
      if (onlineBusy || onlinePending) throw new Error('Finish or retry the pending operation before signing out.');
      const { error } = await onlineClient().auth.signOut();
      if (error) throw new Error('Sign-out failed. Please retry.');
      battleView?.destroy();
      battleView = null;
      battleSession = null;
      disposeRadiantBattle();
      onlineWallet = null;
      playerProfile = null;
      playMode = 'legacy';
      journey.profile = null;
      journey.screen = 'title';
      menuHistory.clear();
      resetConduitLoadoutView();
      render();
      return;
    }
    const frame = button.dataset.buyFrame ?? button.dataset.equipFrame;
    if (frame !== 'default' && frame !== 'thin-outline' && frame !== 'double-outline' && frame !== 'corner-brackets') throw new Error('Unknown profile frame.');
    if (button.dataset.buyFrame) {
      if (!await gameConfirm('Permanently unlock this profile frame for 10 Null-Prismatica? It has no gameplay effects.', { title: 'Cosmetic Store', confirmLabel: 'Buy frame' })) {
        setShopHostLine(app, 'veylin', 'cancel');
        return;
      }
      await performOnline({ kind: 'purchaseFrame', frame });
    } else {
      const icon = playerProfile.icon;
      if (icon !== 'neutral' && !isStarterId(icon) && !isProfilePictureId(icon)) throw new Error('Invalid saved profile picture.');
      await performOnline({ kind: 'updateProfile', displayName: playerProfile.displayName, bio: playerProfile.bio, icon, frame });
    }
    renderMenu();
    setShopHostLine(app, 'veylin', button.dataset.buyFrame ? 'saved' : 'equipped');
    showError(button.dataset.buyFrame ? 'Profile frame purchased and saved. Equip it at any time.' : 'Profile frame equipped.', 'success');
  } catch (error) {
    console.error('Online store or profile operation failed', error);
    showError(errorMessage(error));
  }
});

app.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const tab = event.target.closest<HTMLButtonElement>('[data-social-tab]');
  const button = event.target.closest<HTMLButtonElement>('[data-friend-action]');
  const refresh = event.target.closest<HTMLButtonElement>('[data-refresh-social]');
  if (refresh) {
    try {
      if (playMode !== 'online') throw new Error('Sign in to refresh friends.');
      await performOnline({ kind: 'read' });
      renderMenu();
      app.querySelector('#online-friend-result')!.textContent = 'Friend list refreshed.';
    } catch (error) {
      console.error('Friend list refresh failed', error);
      showError(errorMessage(error));
    }
    return;
  }
  if (tab) {
    const category = tab.dataset.socialTab;
    if (category !== 'incoming' && category !== 'outgoing') {
      showError('Unknown friend list.');
      return;
    }
    friendRequestTab = category;
    app.querySelectorAll<HTMLButtonElement>('[data-social-tab]').forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
    app.querySelectorAll<HTMLElement>('[data-social-panel]').forEach(panel => { panel.hidden = panel.dataset.socialPanel !== category; });
  }
  if (!button || button.disabled) return;
  try {
    if (playMode !== 'online') throw new Error('Sign in to manage friends.');
    const kind = button.dataset.friendAction;
    const userId = button.dataset.userId;
    if (!userId || (kind !== 'acceptFriendRequest' && kind !== 'declineFriendRequest' && kind !== 'cancelFriendRequest' && kind !== 'removeFriend')) throw new Error('Invalid friend action.');
    if (kind === 'removeFriend' && !await gameConfirm('Remove this friend? They can send a new request later.', { title: 'Remove friend', confirmLabel: 'Remove', danger: true })) return;
    await performOnline({ kind, userId });
    if (kind === 'removeFriend' && viewedFriend) { viewedFriend = null; profileTab = 'friends'; }
    renderMenu();
    app.querySelector('#online-friend-result')!.textContent = kind === 'acceptFriendRequest' ? 'Friend request accepted.' : kind === 'declineFriendRequest' ? 'Friend request declined.' : kind === 'cancelFriendRequest' ? 'Friend request cancelled.' : 'Friend removed.';
  } catch (error) {
    console.error('Friend operation failed', error);
    showError(errorMessage(error));
  }
});

app.addEventListener('submit', async event => {
  if (!(event.target instanceof HTMLFormElement) || event.target.id !== 'online-friend-form') return;
  event.preventDefault();
  try {
    if (playMode !== 'online') throw new Error('Sign in to add friends.');
    const identity = String(new FormData(event.target).get('username') ?? '').trim();
    await performOnline(/^LL-[0-9A-F]{4}-[0-9A-F]{4}$/i.test(identity)
      ? { kind: 'friendRequest', friendCode: identity.toUpperCase() }
      : { kind: 'friendRequest', username: identity });
    renderMenu();
    app.querySelector('#online-friend-result')!.textContent = 'Friend request sent.';
  } catch (error) {
    console.error('Friend request failed', error);
    showError(errorMessage(error));
  }
});

app.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-calamitic-ascension]');
  if (!button || button.disabled || menuPage !== 'team' || characterCategory !== 'bearers') return;
  if (!journey.profile || !account) return;
  const id = button.dataset.calamiticAscension;
  if (!isStarterId(id)) return;
  const starter = getStarter(id);
  openCalamiticAscension(starter, () => account!, async (step, expected) => {
    account = playMode === 'online'
      ? (await performOnline({ kind: 'ascendCharacter', id, step, expected })).account
      : ascendCharacter(gameStorage, id, step, expected);
  }, () => {
    if (menuPage === 'team' && characterCategory === 'bearers' && (selectedCharacter ?? journey.profile?.starterId) === id) updateCharacterTab(app, starter, characterTab, account);
  });
});

app.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-upgrade]');
  if (!button || button.disabled || menuPage !== 'team' || characterCategory !== 'bearers') return;
  let saved = false;
  try {
    if (!journey.profile || !account) throw new Error('Character progression is unavailable.');
    const kind = button.dataset.upgrade;
    if (kind !== 'level' && kind !== 'evolve' && kind !== 'convergence' && kind !== 'convergence-max') throw new Error('Unknown or unavailable character upgrade.');
    const starter = getStarter(selectedCharacter ?? journey.profile.starterId);
    const expected = ownedProgress(account, starter.id);
    const maximum = kind === 'convergence-max' ? convergentLightMaxPlan(account, starter.id, expected) : null;
    const cost = kind === 'level' ? characterLevelCost(starter.id, expected)
      : kind === 'evolve' ? characterEvolutionCost(starter.id, expected)
        : maximum ? maximum.cost : convergentLightRankCost(starter.id, expected);
    const materials = Object.entries(cost.materials).map(([id, amount]) => `${amount} [${materialName(id)}]`).join(', ');
    const fodderIds = kind === 'evolve' ? Array.from(app.querySelectorAll<HTMLInputElement>('[data-evolution-fodder]:checked'))
      .map((input) => input.dataset.evolutionFodder ?? '') : [];
    const options = fodderIds.length ? evolutionFodderOptions(account, starter.elementId, expected.evolution, starter.id) : [];
    const consumed = fodderIds.map((id) => {
      const option = options.find((entry) => entry.copy.instanceId === id);
      if (!option) throw new Error('Selected captured Elemental-Devourer is missing.');
      return `[${option.creature.name}] · Lv.${option.copy.level ?? capturedProgress(option.copy).level}`;
    });
    const actionLabel = kind === 'level' ? 'Level up' : kind === 'evolve' ? 'Evolve'
      : kind === 'convergence-max' ? 'Max Level Convergent Light' : 'Raise Convergent Light rank';
    const confirmLabel = kind === 'level' ? 'Level up' : kind === 'evolve' ? 'Evolve'
      : kind === 'convergence-max' ? 'Max Level' : 'Raise rank';
    const target = maximum ? ` to Rank ${maximum.targetRank}` : '';
    if (!await gameConfirm(`${actionLabel} [${characterName(starter.id, expected.evolution, expected.ascension?.stats === true)}]${target} for ${cost.fractalis} [Prismatica]${materials ? ` and ${materials}` : ''}?${consumed.length ? `\n\nThese Elemental-Devourers will be permanently consumed:\n${consumed.join('\n')}\n\nThis cannot be undone.` : ''}`, { title: actionLabel, confirmLabel, danger: consumed.length > 0 })) return;
    const currency = app.querySelector('#fractalis-balance');
    const premium = app.querySelector('#lycalis-balance');
    if (!currency || !premium) throw new Error('Currency display is missing.');
    const before = structuredClone(currentAccount());
    account = playMode === 'online'
      ? (await performOnline({ kind: 'upgradeCharacter', id: starter.id, upgradeKind: kind, expected, fodderIds })).account
      : upgradeCharacter(gameStorage, starter.id, kind, expected, fodderIds);
    saved = true;
    const updatedAccount = account;
    fractalis = account.fractalis;
    updateCharacterTab(app, starter, characterTab, account);
    const progress = ownedProgress(account, starter.id);
    const rosterButton = app.querySelector(`[data-owned-character="${starter.id}"]`);
    const rosterLevel = rosterButton?.querySelector('span > small');
    const rosterName = rosterButton?.querySelector('span > strong');
    if (rosterName) rosterName.textContent = characterName(starter.id, progress.evolution, progress.ascension?.stats === true);
    if (rosterLevel) rosterLevel.textContent = `Lv.${progress.level} · Evo.${displayEvolution(starter.id, progress.evolution)}`;
    const rosterPortrait = rosterButton?.querySelector('img');
    if (rosterPortrait) {
      const art = portraitAttributes(starter, progress.evolution, progress.ascension?.stats === true);
      rosterPortrait.src = art.src;
      rosterPortrait.alt = art.alt;
      const facing = characterFacing(starter.id, progress.evolution);
      rosterPortrait.dataset.facing = facing.facing;
      rosterPortrait.dataset.mirrored = String(facing.mirrored);
    }
    currency.textContent = String(account.fractalis);
    premium.textContent = String(account.lycalis);
    if (fodderIds.length) renderMenu();
    const updatedProgress = ownedProgress(updatedAccount, starter.id);
    const presentationKind = kind === 'convergence-max' ? 'convergence' : kind;
    celebrateUpgrade(app, starter, presentationKind, updatedProgress);
    // Saved, so the figure answers with the kit's ring and burst and the exact new value (D-498 N6).
    const figure = app.querySelector('[data-team-portrait]');
    const strength = presentationKind === 'level' ? .6 : .9;
    if (figure) actionFx(figure, { kick: strength, amount: presentationKind === 'level' ? `Lv. ${updatedProgress.level}`
      : presentationKind === 'evolve' ? `Evolution ${displayEvolution(starter.id, updatedProgress.evolution)}` : `Rank ${updatedProgress.convergenceRank ?? 1}` });
    else sceneKick(strength);
    const result = app.querySelector('#upgrade-result');
    const completion = kind === 'level' ? `reached Level ${progress.level}` : kind === 'evolve' ? 'evolved' : `raised Convergent Light to Rank ${progress.convergenceRank ?? 1}`;
    if (result) result.textContent = `${characterName(starter.id, progress.evolution, progress.ascension?.stats === true)} ${completion}.`;
    else showError(`${characterName(starter.id, progress.evolution, progress.ascension?.stats === true)} ${completion}.`, 'success');
    await presentUpgrade(before, updatedAccount, starter.id, presentationKind);
  } catch (error) {
    console.error('Character upgrade rejected', error);
    showError(`${saved ? 'Upgrade is saved, but its presentation could not complete.' : 'Upgrade was not completed.'} ${errorMessage(error)}`);
  }
});

app.addEventListener('change', (event) => {
  if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-evolution-fodder]')) return;
  try {
    updateEvolutionSelection(app);
    const card = event.target.closest<HTMLElement>('[data-fodder-copy]');
    if (card && event.target.checked && !event.target.disabled) {
      rarityFeedback(card, evolutionRarity(Number(event.target.dataset.fodderValue)));
    }
  } catch (error) {
    console.error('Evolution selection unavailable', error);
    showError('Evolution selection unavailable. Reopen the evolution screen.');
  }
});

app.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-summon-banner]');
  if (!button || menuPage !== 'summon' && menuPage !== 'special-banner-archive') return;
  try {
    const id = button.dataset.summonBanner;
    if (!isSummonBannerId(id)) throw new Error('Unknown summon banner.');
    if (id === selectedBanner) return;
    selectedBanner = id;
    renderMenu();
    app.querySelector<HTMLButtonElement>(`[data-summon-banner="${id}"]`)?.focus({ preventScroll: true });
  } catch (error) {
    console.error('Banner selection failed', error);
    showError(errorMessage(error));
  }
});

app.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const category = event.target.closest<HTMLButtonElement>('[data-character-category]');
  const capture = event.target.closest<HTMLButtonElement>('[data-owned-capture]');
  const max = event.target.closest<HTMLButtonElement>('[data-max-level]');
  const confirmMax = event.target.closest<HTMLButtonElement>('[data-confirm-max-level]');
  if (!category && !capture && !max && !confirmMax) return;
  let saved = false;
  try {
    if (category) {
      const value = category.dataset.characterCategory;
      if (value !== 'squad' && value !== 'bearers' && value !== 'creatures') throw new Error('Unknown Team area.');
      characterCategory = value;
      renderMenu();
      app.querySelector<HTMLButtonElement>(`[data-character-category="${value}"]`)?.focus({ preventScroll: true });
    } else if (capture) {
      const id = capture.dataset.ownedCapture;
      if (!id || !currentAccount().capturedCharacters?.some((copy) => copy.instanceId === id)) throw new Error('Choose an owned captured Elemental-Devourer.');
      selectedCapture = id;
      renderMenu();
      app.querySelector<HTMLButtonElement>(`[data-owned-capture="${id}"]`)?.focus({ preventScroll: true });
    } else if (max) {
      const id = max.dataset.maxLevel;
      if (!id) throw new Error('Character selection is missing.');
      const preview = maxLevelPreview(currentAccount(), id);
      const dialog = app.querySelector<HTMLDialogElement>('#max-level-dialog');
      const content = dialog?.querySelector('[data-max-level-content]');
      if (!dialog || !content) throw new Error('Max Level panel is missing.');
      pendingMaxLevel = preview.plan;
      content.innerHTML = preview.html;
      const error = dialog.querySelector('[data-max-level-error]');
      if (error) error.textContent = '';
      max.focus({ preventScroll: true });
      dialog.showModal();
    } else if (confirmMax) {
      if (!pendingMaxLevel) throw new Error('Reopen Max Level to calculate the current cost.');
      const id = pendingMaxLevel.id;
      const dialog = app.querySelector<HTMLDialogElement>('#max-level-dialog');
      const currency = app.querySelector('#fractalis-balance');
      if (!dialog || !currency) throw new Error('Max Level controls are missing.');
      const before = structuredClone(currentAccount());
      account = playMode === 'online' ? (await performOnline({ kind: 'levelMax', id, expected: pendingMaxLevel })).account : levelCharacterToMaximum(gameStorage, pendingMaxLevel);
      saved = true;
      const after = account;
      fractalis = account.fractalis;
      pendingMaxLevel = null;
      dialog.close();
      if (isStarterId(id)) {
        const starter = getStarter(id);
        updateCharacterTab(app, starter, characterTab, account);
        const progress = ownedProgress(account, id);
        const label = app.querySelector(`[data-owned-character="${id}"] span > small`);
        if (label) label.textContent = `Lv.${progress.level} · Evo.${displayEvolution(starter.id, progress.evolution)}`;
        currency.textContent = String(account.fractalis);
        celebrateUpgrade(app, starter, 'level', progress);
        sceneKick(.6);
      } else renderMenu();
      app.querySelector<HTMLButtonElement>(`[data-max-level="${id}"]`)?.focus({ preventScroll: true });
      const result = app.querySelector('#upgrade-result') ?? app.querySelector('#character-lock-result');
      if (result) result.textContent = 'Leveling complete.';
      await presentUpgrade(before, after, id, 'level');
    }
  } catch (error) {
    console.error('Character management failed', error);
    const status = app.querySelector('[data-max-level-error]');
    if (status && app.querySelector('#max-level-dialog[open]')) status.textContent = errorMessage(error);
    else showError(`${saved ? 'Leveling is saved, but its presentation could not complete. ' : ''}${errorMessage(error)}`);
  }
});

app.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLElement>('[data-page="conduit-store"], [data-page="conduit-upgrade"]');
  if (!button) return;
  try {
    const destination = button.dataset.page;
    if (destination !== 'conduit-store' && destination !== 'conduit-upgrade') throw new Error('Unknown Conduit menu.');
    const target = button.dataset.upgradeTarget;
    if (target !== undefined && !isConduitId(target)) throw new Error('Unknown Conduit selection.');
    if (menuPage === destination) return;
    await transitionActivity(() => {
      if (target) upgradeConduitSelection = target;
      visitMenu(destination);
      if (destination === 'conduit-store') storeRarity = button.hasAttribute('data-market-calamitic') ? 'Calamitic' : '';
      renderMenu();
    });

  } catch (error) {
    console.error('Conduit menu navigation failed', error);
    showError(errorMessage(error));
  }
});

/** Refreshes the open Conduit loadout in place; falls back to a full render only when no loadout is on screen. */
/** Big equip banner in the Conduit's own palette, after the change has saved. */
function equipBanner(name: string, rarity: string, master = false): void {
  celebrate(master ? 'Master equipped' : 'Equipped', { ...rarityPalette(rarity), subtitle: name });
  sceneKick(master ? .8 : .5);
}

function performLocalLoadout(operation: SavedLoadoutOperation): Account {
  switch (operation.kind) {
    case 'saveSquadLoadout': return saveSquadLoadout(gameStorage, operation.id, operation.name);
    case 'renameSquadLoadout': return renameSquadLoadout(gameStorage, operation.id, operation.name);
    case 'equipSquadLoadout': return equipSquadLoadout(gameStorage, operation.id);
    case 'deleteSquadLoadout': return deleteSquadLoadout(gameStorage, operation.id);
    case 'saveConduitConfiguration': return saveConduitConfiguration(gameStorage, operation.character, operation.index, operation.name);
    case 'renameConduitConfiguration': return renameConduitConfiguration(gameStorage, operation.character, operation.index, operation.name);
    case 'equipConduitConfiguration': return equipConduitConfiguration(gameStorage, operation.character, operation.index);
  }
}
let savedLoadoutBusy = false;
app.addEventListener('click', async event => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-saved-loadout-action]') : null;
  if (!button || button.disabled || savedLoadoutBusy || onlineBusy || activityTransitionPending()) return;
  savedLoadoutBusy = true;
  const originalLabel = button.textContent;
  let persisted = false;
  try {
    const operation = await savedLoadoutOperation(button);
    if (!operation) return;
    button.disabled = true;
    button.textContent = 'Applying…';
    const previousView = teamView, previousPage = menuPage;
    account = playMode === 'online' ? (await performOnline(operation)).account : performLocalLoadout(operation);
    persisted = true;
    const subject = 'character' in operation ? 'Configuration' : 'Loadout';
    const message = `${subject} ${operation.kind.startsWith('equip') ? 'equipped'
      : operation.kind.startsWith('rename') ? 'renamed'
        : operation.kind.startsWith('delete') ? 'deleted' : 'saved'}`;
    if (journey.screen === 'menu' && menuPage === previousPage && teamView === previousView) {
      const scroll = window.scrollY;
      const loadoutScroll = app.querySelector('.lk-screen-body')?.scrollTop ?? 0;
      if ('character' in operation) refreshLoadout(operation.character);
      else renderMenu();
      if (!('character' in operation) && app.querySelector('[data-saved-loadouts]')) {
        selectSquadLoadout(app, operation.kind === 'deleteSquadLoadout' ? '' : operation.id);
      }
      window.scrollTo({ top: scroll });
      const loadoutBody = app.querySelector('.lk-screen-body');
      if (loadoutBody) loadoutBody.scrollTop = loadoutScroll;
      const entry = 'character' in operation
        ? app.querySelector<HTMLElement>(`[data-config-character="${operation.character}"][data-config-index="${operation.index}"]`)
        : app.querySelector<HTMLElement>(`[data-saved-id="${operation.kind === 'deleteSquadLoadout' ? '' : operation.id}"]`);
      const host = entry ?? app.querySelector<HTMLElement>('[data-saved-loadouts], [data-saved-configurations]');
      const status = app.querySelector<HTMLElement>('[data-saved-loadout-status]');
      if (status) status.textContent = `${message}.`;
      if (host) {
        const focus = host.querySelector<HTMLElement>(`[data-saved-loadout-action="${operation.kind}"]`) ??
          host.querySelector<HTMLElement>('[data-saved-name]');
        focus?.focus({ preventScroll: true });
        if (operation.kind !== 'deleteSquadLoadout') rarityFeedback(host, 'Omnic', message);
      }
    }
    if (operation.kind !== 'deleteSquadLoadout') { celebrate(message, rarityPalette('Omnic')); sceneKick(.5); }
  } catch (error) {
    console.error('Saved loadout operation rejected', error);
    showError(`${persisted ? 'Loadout saved, but its display could not refresh.' : 'Could not complete the loadout change.'} ${errorMessage(error)}`);
  } finally {
    savedLoadoutBusy = false;
    if (button.isConnected) { button.disabled = false; button.textContent = originalLabel; }
  }
});

function refreshLoadout(owner: string): void {
  if (account) {
    const starter = isStarterId(owner);
    const copy = starter ? undefined : account.capturedCharacters?.find(entry => entry.instanceId === owner);
    const creature = copy ? getCreature(copy.creatureId) : undefined;
    const name = starter ? characterName(owner, ownedProgress(account, owner).evolution, ownedProgress(account, owner).ascension?.stats === true) : creature?.name ?? '';
    const element = starter ? getStarter(owner).elementId : creature?.element;
    if (element && refreshConduitLoadout(app, owner, name, element, account)) return;
  }
  if (isStarterId(owner)) updateCharacterTab(app, getStarter(owner), 'equipment', account);
  else renderMenu();
}

app.addEventListener('change', async (event) => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.matches('[data-capture-conduit]')) return;
  const select = event.target;
  const id = select.dataset.captureConduit;
  try {
    if (!id || (select.value && !isConduitId(select.value))) throw new Error('Invalid captured equipment selection.');
    const conduit = isConduitId(select.value) ? select.value : null;
    const slot = Number(select.dataset.captureSlot);
    account = playMode === 'online' ? (await performOnline({ kind: 'equipConduit', character: id, slot, conduit })).account : equipConduit(gameStorage, id, slot, conduit);
    refreshLoadout(id);
    if (conduit) {
      const target = app.querySelector<HTMLElement>(`[data-loadout-slot="${slot}"]`) ?? app.querySelector<HTMLElement>('[data-conduit-loadout]');
      if (target) equipSparkle(target, getConduit(conduit).rarity);
      equipBanner(getConduit(conduit).name, getConduit(conduit).rarity);
    }
    const status = app.querySelector('#conduit-equipment-result');
    if (status) status.textContent = conduit ? `${getConduit(conduit).name} equipped.` : 'Conduit removed.';
  } catch (error) {
    console.error('Captured equipment rejected', error);
    if (id) refreshLoadout(id); else renderMenu();
    showError(`Conduits were not changed. ${errorMessage(error)}`);
  }
});

app.addEventListener('change', async (event) => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.matches('[data-conduit-slot]')) return;
  try {
    if (menuPage !== 'team' || characterCategory !== 'bearers' || !selectedCharacter) throw new Error('Choose an owned character before equipping.');
    const control = event.target;
    const id = control.value === '' ? null : control.value;
    if (id !== null && !isConduitId(id)) throw new Error('Unknown Conduit.');
    const slot = Number(control.dataset.conduitSlot);
    account = playMode === 'online' ? (await performOnline({ kind: 'equipConduit', character: selectedCharacter, slot, conduit: id })).account : equipConduit(gameStorage, selectedCharacter, slot, id);
    refreshLoadout(selectedCharacter);
    if (id && isConduitId(id)) {
      const target = app.querySelector<HTMLElement>(`[data-loadout-slot="${slot}"]`) ?? app.querySelector<HTMLElement>('[data-conduit-loadout]');
      if (target) equipSparkle(target, getConduit(id).rarity);
      equipBanner(getConduit(id).name, getConduit(id).rarity);
    }
    const status = app.querySelector('#conduit-equipment-result');
    if (!status) throw new Error('Conduit equipment status is missing.');
    status.textContent = `${id === null ? 'Conduit removed' : `${getConduit(id).name} equipped`}.`;
    app.querySelector<HTMLSelectElement>(`[data-conduit-slot="${control.dataset.conduitSlot}"]`)?.focus({ preventScroll: true });
  } catch (error) {
    console.error('Conduit equipment rejected', error);
    if (account && selectedCharacter) refreshLoadout(selectedCharacter);
    showError(`Equipment was not changed. ${errorMessage(error)}`);
  }
});

app.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-open-loadout]');
  if (!button || button.disabled) return;
  void openConduitPage();
});

app.addEventListener('input', (event) => {
  if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-loadout-search]')) return;
  conduitSearch = event.target.value;
  applyConduitSearch(app, conduitSearch);
});

/** Opens the dedicated full-page Conduit loadout for the selected Element-Bearer or captured copy. */
async function openConduitPage(): Promise<void> {
  if (activityTransitionPending()) return;
  try {
    await transitionActivity(() => {
      if (menuPage !== 'team') visitMenu('team');
      teamView = teamView === 'capture' || teamView === 'capture-conduits' ? 'capture-conduits' : 'conduits';
      characterTab = 'overview';
      renderMenu();
    });
    app.querySelector<HTMLElement>('.lk-screen[data-menu-screen="team"] .lk-title')?.focus({ preventScroll: true });
  } catch (error) {
    console.error('Conduit loadout navigation failed', error);
    showError(errorMessage(error));
  }
}

app.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('[data-loadout-equip], [data-loadout-unequip], [data-loadout-clear]');
  if (!button || button.disabled || onlineBusy) return;
  const owner = button.dataset.loadoutOwner ?? '';
  const starter = isStarterId(owner);
  try {
    if (menuPage !== 'team' || (starter ? owner !== selectedCharacter : owner !== selectedCapture)) throw new Error('Choose an owned character before equipping.');
    if (button.hasAttribute('data-loadout-clear')) {
      account = playMode === 'online' ? (await performOnline({ kind: 'unequipAllConduits', character: owner })).account
        : unequipAllConduits(gameStorage, owner);
      refreshLoadout(owner);
      const status = app.querySelector('#conduit-equipment-result');
      if (status) status.textContent = `All Conduits${starter ? ', including the Master,' : ''} unequipped. Owned Conduits and upgrades are unchanged.`;
      app.querySelector<HTMLElement>('.lk-screen[data-menu-screen="team"] .lk-title')?.focus({ preventScroll: true });
      return;
    }
    const equip = button.dataset.loadoutEquip;
    if (equip !== undefined && !isConduitId(equip)) throw new Error('Unknown Conduit.');
    const slot = Number(equip !== undefined ? button.dataset.loadoutTarget : button.dataset.loadoutUnequip);
    if (!Number.isInteger(slot) || slot < 0) throw new Error('No empty Conduit slot is available.');
    await changeConduitLoadout({ owner, slot, conduit: equip ?? null });
  } catch (error) {
    console.error('Conduit loadout change rejected', error);
    if (account && (!starter || owner === selectedCharacter)) refreshLoadout(owner);
    showError(`Equipment was not changed. ${errorMessage(error)}`);
  }
});

let conduitLoadoutPending = false;
async function changeConduitLoadout({ owner, slot, conduit, fromSlot }: ConduitLoadoutChange): Promise<void> {
  if (onlineBusy || conduitLoadoutPending || fromSlot === slot) return;
  const starter = isStarterId(owner);
  conduitLoadoutPending = true;
  try {
    if (menuPage !== 'team' || (starter ? owner !== selectedCharacter : owner !== selectedCapture))
      throw new Error('Choose an owned character before equipping.');
    account = playMode === 'online'
      ? (await performOnline({ kind: 'equipConduit', character: owner, slot, conduit, ...(fromSlot === undefined ? {} : { fromSlot }) })).account
      : equipConduit(gameStorage, owner, slot, conduit, fromSlot);
    refreshLoadout(owner);
    const status = app.querySelector('#conduit-equipment-result');
    if (status) status.textContent = conduit ? `Equipped in slot ${slot + 1}.` : `Slot ${slot + 1} cleared.`;
    if (conduit && isConduitId(conduit)) {
      const target = app.querySelector<HTMLElement>(`[data-loadout-slot="${slot}"]`);
      if (target) equipSparkle(target, getConduit(conduit).rarity);
      equipBanner(getConduit(conduit).name, getConduit(conduit).rarity);
    }
    app.querySelector<HTMLElement>(`[data-loadout-slot="${slot}"]`)?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  } catch (error) {
    console.error('Conduit loadout change rejected', error);
    if (account && (!starter || owner === selectedCharacter)) refreshLoadout(owner);
    showError(`Equipment was not changed. ${errorMessage(error)}`);
  } finally {
    conduitLoadoutPending = false;
  }
}

if (import.meta.env.DEV) bindDebugPhrase(document, () =>
  !gameStorage.active && !onlineBusy && !onlinePending && !playerInfoOpen &&
  (journey.screen !== 'menu' || menuPage !== 'battle') &&
  !document.querySelector('dialog[open]') && !gameDialogPending() && !activityTransitionPending(), () => {
    try {
      gameStorage.activate();
      battleView?.destroy();
      battleView = null;
      battleSession = null;
      disposeRadiantBattle();
      menuHistory.clear();
      resetConduitLoadoutView();
      journey.screen = 'title';
      journey.profile = null;
      journey.selected = null;
      selectedCharacter = 'ember';
      selectedCapture = undefined;
      characterTab = 'overview';
      characterCategory = 'bearers';
      teamView = 'detail';
      menuPage = 'home';
      enter();
      showError('Debug profile active. All gameplay content is unlocked in memory only. Exit debug or reload to return to your real saves.', 'info');
    } catch (error) {
      console.error('Debug profile activation failed', error);
      showError(`Could not activate the test profile. ${errorMessage(error)}`);
    }
  });

app.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('[data-exit-debug]') && gameStorage.active) window.location.reload();
});

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented) return;
  if (document.querySelector('#online-account[open]')) return;
  if (event.target instanceof HTMLElement && event.target.closest('#online-account-open')) return;
  if (gameDialogPending()) return;
  if (journey.screen !== 'title' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target instanceof HTMLElement && event.target.closest('button, input, textarea, select')) return;
  if (['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(event.key)) return;
  if (app.querySelector<HTMLElement>('#save-recovery:not([hidden])')) return;
  event.preventDefault();
  openOnlineAccount(enterOnline);
});

window.addEventListener('pagehide', () => {
  stopAutosave?.();
  stopAutosave = null;
  autosaveIdentity = null;
  document.querySelector('.autosave-notice')?.remove();
});
window.addEventListener('pageshow', syncAutosave);
if (menuWorkspace) {
  journey.enter(gameStorage);
  menuPage = 'home';
  teamView = 'menu';
}
render();
if (!menuWorkspace && new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery') openOnlineAccount();
else if (!gameStorage.active && import.meta.env.VITE_SUPABASE_URL) {
  void onlineUsername().then(async user => {
    if (user && journey.screen === 'title' && !gameStorage.active) await enterOnline();
  }).catch(error => { console.error('Online session restoration failed', error); showError(errorMessage(error)); });
}
if (settingsError) showError(settingsError);
if (musicSettingsError) showError(musicSettingsError);
if (hotkeyError) showError([settingsError, hotkeyError].filter(Boolean).join(' '));
if (speedError) showError([settingsError, hotkeyError, speedError].filter(Boolean).join(' '));
