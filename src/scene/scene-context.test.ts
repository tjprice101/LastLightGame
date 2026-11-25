import { describe, expect, it, vi } from 'vitest';
import { elementAccents } from '../content/dungeon-art';
import { createSceneContext } from './scene-context';
import { accentFor } from './scene-palettes';

function context() {
  const show = vi.fn(), applyAccent = vi.fn();
  return { scene: createSceneContext({ show }, applyAccent), show, applyAccent };
}

describe('scene context (D-498)', () => {
  it('shows the screen scene and applies the same accent', () => {
    const { scene, show, applyAccent } = context();
    scene.show('home', 'botanic');
    expect(show).toHaveBeenLastCalledWith('home', 'botanic', null);
    expect(applyAccent).toHaveBeenLastCalledWith(elementAccents.botanic);
  });
  it('the selected item recolours scene and interface together, and survives a redraw of the same screen', () => {
    const { scene, show, applyAccent } = context();
    scene.show('gameplay', 'infernic');
    scene.focus({ element: 'oceanic' });
    expect(show).toHaveBeenLastCalledWith('gameplay', 'infernic', { element: 'oceanic' });
    expect(applyAccent).toHaveBeenLastCalledWith(elementAccents.oceanic);
    scene.show('gameplay', 'infernic');
    expect(show).toHaveBeenLastCalledWith('gameplay', 'infernic', { element: 'oceanic' });
    expect(applyAccent).toHaveBeenLastCalledWith(elementAccents.oceanic);
  });
  it('clearing the focus, or leaving the screen, returns to the screen scene', () => {
    const { scene, show, applyAccent } = context();
    scene.show('gameplay', null);
    scene.focus({ element: 'chaotic' });
    scene.focus(null);
    expect(show).toHaveBeenLastCalledWith('gameplay', null, null);
    expect(applyAccent).toHaveBeenLastCalledWith(accentFor('gameplay', null));
    scene.focus({ element: 'chaotic' });
    scene.show('summon', null);
    expect(show).toHaveBeenLastCalledWith('summon', null, null);
    expect(applyAccent).toHaveBeenLastCalledWith(accentFor('summon', null));
    scene.show('gameplay', null);
    expect(show).toHaveBeenLastCalledWith('gameplay', null, null);
  });
  it('battle sleeps the scene and keeps the leader accent', () => {
    const { scene, show, applyAccent } = context();
    scene.show('battle', 'tranquilitic');
    expect(show).toHaveBeenLastCalledWith('battle', 'tranquilitic', null);
    expect(applyAccent).toHaveBeenLastCalledWith(elementAccents.tranquilitic);
  });
  it('a focus set before any screen is shown waits for the screen', () => {
    const { scene, show } = context();
    scene.focus({ element: 'oceanic' });
    expect(show).not.toHaveBeenCalled();
  });
});
