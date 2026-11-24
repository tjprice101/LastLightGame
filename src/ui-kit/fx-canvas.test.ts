import { describe, expect, it } from 'vitest';
import { FxField } from './fx-canvas';

const count = (field: FxField, kind: string) => field.particles.filter(particle => particle.kind === kind).length;

describe('action effect particles (D-498)', () => {
  it('builds a ring, sparks, motes and the exact number for one action', () => {
    const field = new FxField();
    field.burst(100, 200, { color: '#ffb59a', strength: .5, amount: '+1,250' });
    expect(count(field, 'ring')).toBe(1);
    expect(count(field, 'spark')).toBe(20);
    expect(count(field, 'mote')).toBe(9);
    expect(field.particles.find(particle => particle.kind === 'text')!.text).toBe('+1,250');
    expect(field.particles.every(particle => particle.color === '#ffb59a')).toBe(true);
  });
  it('grows with the size of the moment and halves under load', () => {
    const field = new FxField();
    field.burst(0, 0, { color: '#fff', strength: 1 });
    expect(count(field, 'ring')).toBe(2);
    expect(count(field, 'spark')).toBe(28);
    expect(field.particles.some(particle => particle.kind === 'text')).toBe(false);
    field.clear();
    field.density = .5;
    field.burst(0, 0, { color: '#fff', strength: 1 });
    expect(count(field, 'spark')).toBe(14);
  });
  it('is finite: every particle dies and returns to the pool', () => {
    const field = new FxField();
    field.burst(0, 0, { color: '#fff', strength: 1, amount: 'Lv. 16' });
    const total = field.alive;
    for (let elapsed = 0; elapsed < 3000 && field.alive; elapsed += 16) field.step(16);
    expect(field.alive).toBe(0);
    field.burst(0, 0, { color: '#fff', strength: 1, amount: 'Lv. 16' });
    expect(field.alive).toBe(total);
  });
  it('sends sparks outward and slows them down', () => {
    const field = new FxField();
    field.burst(0, 0, { color: '#fff', strength: .5 });
    const spark = field.particles.find(particle => particle.kind === 'spark')!;
    const speed = Math.hypot(spark.vx, spark.vy);
    field.step(150);
    expect(Math.hypot(spark.x, spark.y)).toBeGreaterThan(10);
    expect(Math.abs(spark.vx)).toBeLessThan(speed);
  });
  it('removes one action without touching another, and spreads the same way every time', () => {
    const field = new FxField(), twin = new FxField();
    const first = field.burst(0, 0, { color: '#fff', strength: .5 });
    field.burst(50, 50, { color: '#000', strength: .5 });
    twin.burst(0, 0, { color: '#fff', strength: .5 });
    expect(field.particles.filter(particle => particle.group === first).map(particle => particle.vx))
      .toEqual(twin.particles.map(particle => particle.vx));
    field.cancel(first);
    expect(field.particles.every(particle => particle.color === '#000')).toBe(true);
  });
});
