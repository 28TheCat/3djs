import type { Object3D } from 'three';

// Exact damped spring step, retaining velocity when the pointer changes direction.
export class Spring {
  value = 0;
  velocity = 0;

  // From rest, a step in mouse position reaches 90% of its angle in ~100 ms.
  followMouse(target: number, dt: number) {
    return this.step(target, dt, 28, 16.5);
  }

  step(target: number, dt: number, decay: number, frequency: number) {
    const offset = this.value - target;
    const c = Math.cos(frequency * dt);
    const s = Math.sin(frequency * dt) / frequency;
    const k = Math.exp(-decay * dt);
    this.value = target + k * (offset * c + (this.velocity + decay * offset) * s);
    this.velocity = k * (this.velocity * c -
      (decay * this.velocity + (decay ** 2 + frequency ** 2) * offset) * s);
    return this.value;
  }
}

// The lift starts before the turn and settles after it. Phase can run backwards.
function pose(card: Object3D, height: number, phase: number, pitch: number,
  yaw: number, hover: number, float: number) {
  const lift = Math.sin(phase * Math.PI) ** 2;
  const turn = Math.min(1, Math.max(0, (phase - .08) / .84));
  const angle = Math.PI * turn * turn * (3 - 2 * turn);
  const follow = 1 - lift;
  card.rotation.set(pitch * follow - .065 * lift, angle + yaw * follow, -.025 * lift);
  card.position.y = height * (float * follow + .014 * hover + .03 * lift);
  card.position.z = height * (.045 * hover + .08 * lift);
}

export class CardMotion {
  private pitch = new Spring();
  private yaw = new Spring();
  private hover = new Spring();
  private float = new Spring();
  private phase: number;

  constructor(flipped: boolean) {
    this.phase = Number(flipped);
  }

  update(card: Object3D, height: number, dt: number, time: number, flipped: boolean,
    active: boolean, x: number, y: number, idle: boolean, mouse: boolean) {
    dt = Math.min(dt, .1);
    this.phase = Math.max(0, Math.min(1, this.phase + (flipped ? dt : -dt) / .64));
    const drift = idle && !active;
    const pitch = active ? x : drift ? .023 * Math.sin(time * .79) + .009 * Math.sin(time * 1.33) : 0;
    const yaw = active ? y : drift ? .04 * Math.sin(time * .6 + .7) + .014 * Math.sin(time * 1.07) : 0;
    const decay = active ? 32 : 13;
    const frequency = active ? 19 : 12;
    pose(card, height, this.phase,
      active && mouse ? this.pitch.followMouse(pitch, dt) : this.pitch.step(pitch, dt, decay, frequency),
      active && mouse ? this.yaw.followMouse(yaw, dt) : this.yaw.step(yaw, dt, decay, frequency),
      this.hover.step(Number(active), dt, 17, 11),
      this.float.step(drift ? .009 * Math.sin(time * 1.21) : 0, dt, 10, 5));
  }
}
