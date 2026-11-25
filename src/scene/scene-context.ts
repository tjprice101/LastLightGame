/**
 * The scene context (D-498): one place that keeps the living scene and the interface accent in step.
 * `show` follows the screen; `focus` lets the item selected inside that screen take over both (an activity's
 * element, a banner's colours). The focus lasts until it is cleared or the screen changes.
 */
import { type ElementId } from '../content/activities';
import { type AmbientScreen } from '../presentation/ambient-background';
import { accentFor, type SceneFocus } from './scene-palettes';

export interface SceneContext {
  /** Shows the scene and accent for a screen. A different screen drops the focus. */
  show(screen: AmbientScreen, leader: ElementId | null): void;
  /** Follows the selected item on the current screen; `null` returns to the screen's own scene. */
  focus(focus: SceneFocus | null): void;
}

export function createSceneContext(
  backdrop: { show(screen: AmbientScreen, leader: ElementId | null, focus?: SceneFocus | null): void },
  applyAccent: (accent: string) => void,
): SceneContext {
  let shown: { screen: AmbientScreen; leader: ElementId | null } | null = null;
  let focused: SceneFocus | null = null;
  const apply = (): void => {
    if (!shown) return;
    backdrop.show(shown.screen, shown.leader, focused);
    applyAccent(accentFor(shown.screen, shown.leader, focused));
  };
  return {
    show(screen, leader) {
      if (shown?.screen !== screen) focused = null;
      shown = { screen, leader };
      apply();
    },
    focus(focus) {
      focused = focus;
      apply();
    },
  };
}
