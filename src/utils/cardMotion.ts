import type { MotionSettings } from '../components/DisplayMotion';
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

const circle = 2 * Math.PI;

// One pose for both WebGL objects and the CSS board. Distances are fractions of height.
export class CardMotion {
  private pitch = new Spring();
  private yaw = new Spring();
  private hover = new Spring();
  private float = new Spring();
  private phase: number;
  private clock = 0;
  private spin = 0;
  x = 0;
  y = 0;
  z = 0;
  rise = 0;
  depth = 0;

  constructor(flipped: boolean) {
    this.phase = Number(flipped);
  }

  step(dt: number, flipped: boolean, active: boolean, x: number, y: number, mouse: boolean,
    settings: MotionSettings, time?: number) {
    dt = Math.min(dt, .05);
    const { speed, amount } = settings;
    active = active && (!mouse || settings.follow);
    const elapsed = dt * speed;
    this.clock += elapsed;
    const t = time ?? this.clock;
    const drift = settings.float && !active;
    const rotating = settings.spin && !active;
    if (rotating) {
      this.spin = (this.spin + elapsed * circle / 8) % circle;
    } else {
      // Return by the shortest arc when grabbing the rotating preview.
      if (this.spin > Math.PI) this.spin -= circle;
      this.spin *= Math.exp(-10 * dt);
      if (Math.abs(this.spin) < .0001) this.spin = 0;
    }
    this.phase = settings.flip ? Math.max(0, Math.min(1, this.phase + (flipped ? elapsed : -elapsed) / .64)) : Number(flipped);
    const pitch = amount * (active ? x : drift ? .023 * Math.sin(t * .79) + .009 * Math.sin(t * 1.33) : 0);
    const yaw = amount * (active ? y : drift ? .04 * Math.sin(t * .6 + .7) + .014 * Math.sin(t * 1.07) : 0);
    const follow = (axis: Spring, value: number) => active && mouse ? axis.followMouse(value, dt)
      : axis.step(value, dt, active ? 32 : 13, active ? 19 : 12);
    const hover = this.hover.step(Number(active), dt, 17, 11);
    const bob = this.float.step(drift ? amount * .009 * Math.sin(t * 1.21) : 0, dt, 10, 5);
    const lift = Math.sin(this.phase * Math.PI) ** 2;
    const turn = Math.min(1, Math.max(0, (this.phase - .08) / .84));
    this.x = follow(this.pitch, pitch) * (1 - lift) - .065 * lift;
    this.y = this.spin + Math.PI * turn * turn * (3 - 2 * turn) + follow(this.yaw, yaw) * (1 - lift);
    this.z = -.025 * lift;
    this.rise = bob * (1 - lift) + .014 * hover + .03 * lift;
    this.depth = .045 * hover + .08 * lift;
    return rotating || drift || this.spin !== 0 || this.phase !== Number(flipped)
      || Math.abs(this.pitch.value - pitch) + Math.abs(this.yaw.value - yaw)
        + Math.abs(this.pitch.velocity) + Math.abs(this.yaw.velocity) + Math.abs(hover - Number(active))
        + Math.abs(bob) + Math.abs(this.float.velocity) + Math.abs(this.hover.velocity) > .0001;
  }

  apply(card: Object3D, height: number) {
    card.rotation.set(this.x, this.y, this.z);
    card.position.y = height * this.rise;
    card.position.z = height * this.depth;
  }
}
