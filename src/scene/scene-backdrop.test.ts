// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSceneBackdrop } from './scene-backdrop';
import { sceneSlowFrameLimit } from './scene-engine';
import { SCENE_QUALITY_KEY, useQualityStorage } from './scene-quality';
import { elementScenes, sceneFor } from './scene-palettes';

/** A WebGL stand-in that records the accent colour of each draw and reports the given GPU name. */
function fakeGl(renderer: string) {
  const accents: number[][] = [];
  let accent: number[] = [];
  const gl = {
    VERTEX_SHADER: 1, FRAGMENT_SHADER: 2, COMPILE_STATUS: 3, LINK_STATUS: 4, ARRAY_BUFFER: 5, STATIC_DRAW: 6, FLOAT: 7, BLEND: 8,
    SRC_ALPHA: 9, ONE_MINUS_SRC_ALPHA: 10, TRIANGLES: 11,
    createBuffer: () => ({}), bindBuffer() {}, bufferData() {}, enableVertexAttribArray() {}, vertexAttribPointer() {}, enable() {}, blendFunc() {},
    createShader: () => ({}), shaderSource() {}, compileShader() {}, getShaderParameter: () => true, getShaderInfoLog: () => '',
    createProgram: () => ({}), attachShader() {}, bindAttribLocation() {}, linkProgram() {}, getProgramParameter: () => true, getProgramInfoLog: () => '',
    getUniformLocation: (_program: object, name: string) => name, isContextLost: () => false,
    getExtension: (name: string) => name === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 1 } : null,
    getParameter: () => renderer,
    useProgram() {}, viewport() {}, uniform2f() {}, uniform1f() {},
    uniform3fv(name: string, value: number[]) { if (name === 'uC3') accent = [...value]; },
    drawArrays() { accents.push(accent); },
  };
  return { gl, accents };
}

describe('scene backdrop', () => {
  let frames: FrameRequestCallback[] = [], now = 0;
  const step = (ms: number) => { now += ms; const due = frames; frames = []; for (const frame of due) frame(now); };
  function mount(renderer = 'ANGLE (NVIDIA)', cores = 8) {
    const { gl, accents } = fakeGl(renderer);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => gl) as unknown as HTMLCanvasElement['getContext']);
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(cores);
    const host = document.createElement('div');
    return { backdrop: createSceneBackdrop(host), host, accents };
  }
  beforeEach(() => {
    frames = []; now = 1000;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.push(callback); return frames.length; });
    vi.stubGlobal('cancelAnimationFrame', () => { frames = []; });
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => {
    vi.unstubAllGlobals(); vi.restoreAllMocks(); useQualityStorage(null);
    document.documentElement.className = '';
    delete document.documentElement.dataset.sceneQuality;
  });

  it('mounts the living scene on a real GPU and leaves the interface at full quality', () => {
    const { backdrop, host } = mount();
    expect(backdrop.live).toBe(true);
    expect(host.querySelector('canvas')).not.toBeNull();
    expect(document.documentElement.classList.contains('scene-live')).toBe(true);
    expect(document.documentElement.dataset.sceneQuality).toBeUndefined();
  });
  it('draws the selected item in place of the screen scene', () => {
    const { backdrop, accents } = mount();
    backdrop.show('gameplay', 'infernic');
    step(16);
    expect(accents.at(-1)).toEqual([...sceneFor('gameplay', 'infernic')!.palette.accent]);
    backdrop.show('gameplay', 'infernic', { element: 'oceanic' });
    step(40);
    expect(accents.at(-1)).toEqual([...elementScenes.oceanic.palette.accent]);
  });
  it('sleeps in battle', () => {
    const { backdrop, accents } = mount();
    backdrop.show('home', null);
    step(16);
    const drawn = accents.length;
    backdrop.show('battle', 'infernic', { element: 'oceanic' });
    step(40); step(40);
    expect(accents.length).toBe(drawn);
  });
  it('tells the kit to drop its blur on a weak device', () => {
    const { backdrop } = mount('ANGLE (NVIDIA)', 4);
    expect(backdrop.live).toBe(true);
    expect(document.documentElement.dataset.sceneQuality).toBe('low');
  });
  it('tells the kit to drop its blur once the device cannot keep pace', () => {
    const { backdrop } = mount();
    backdrop.show('home', null);
    step(16);
    expect(document.documentElement.dataset.sceneQuality).toBeUndefined();
    for (let index = 0; index <= sceneSlowFrameLimit; index++) step(80);
    expect(document.documentElement.dataset.sceneQuality).toBe('low');
  });
  it('stays on the static backdrop under software rendering, where show and kick do nothing', () => {
    const { backdrop, host, accents } = mount('Google SwiftShader');
    expect(backdrop.live).toBe(false);
    expect(host.querySelector('canvas')).toBeNull();
    expect(document.documentElement.classList.contains('scene-live')).toBe(false);
    backdrop.show('home', null, { element: 'oceanic' });
    backdrop.kick();
    step(16);
    expect(accents).toHaveLength(0);
    expect(document.documentElement.dataset.sceneQuality).toBe('low');
  });
  it('remembers a slow-frame downgrade, and a later session starts low', () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } };
    useQualityStorage(storage);
    const { backdrop } = mount();
    backdrop.show('home', null);
    step(16);
    expect(values.has(SCENE_QUALITY_KEY)).toBe(false);
    for (let index = 0; index <= sceneSlowFrameLimit; index++) step(80);
    expect(values.get(SCENE_QUALITY_KEY)).toBe('low');
    delete document.documentElement.dataset.sceneQuality;
    const later = mount();
    expect(later.backdrop.live).toBe(true);
    expect(document.documentElement.dataset.sceneQuality).toBe('low');
  });
});
