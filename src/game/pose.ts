import type { Face } from './types';

export interface RestPose {
  x: number;
  y: number;
  rz: number;
  flip: number;
}

export type Role = 'left' | 'right';

export const IDLE_POSE: Record<Role, RestPose> = {
  left: { x: -28, y: 0, rz: -9, flip: 0 },
  right: { x: 28, y: 2, rz: 11, flip: 0 },
};

const SPOT: Record<Role, { x: number; y: number; rz: number }> = {
  left: { x: -66, y: 6, rz: -15 },
  right: { x: 66, y: 2, rz: 12 },
};

const STAND: Record<Role, RestPose> = {
  left: { x: -32, y: -12, rz: -82, flip: 56 },
  right: { x: 32, y: -12, rz: 86, flip: 62 },
};

export function landingPose(role: Role, face: Face): RestPose {
  if (face === 'flat') return { ...SPOT[role], flip: 0 };
  if (face === 'convex') return { ...SPOT[role], flip: 180 };
  return { ...STAND[role] };
}

export function normalizePose(p: RestPose): RestPose {
  return { ...p, flip: ((p.flip % 360) + 360) % 360 };
}

export function poseTransform(p: RestPose): string {
  return `translate3d(${p.x}px, ${p.y}px, 0) rotateZ(${p.rz}deg) rotateX(${p.flip}deg)`;
}

export interface FlightOptions {
  lift: number;
  turns: number;
  direction: 1 | -1;
}

export function buildFlightKeyframes(from: RestPose, to: RestPose, opts: FlightOptions): Keyframe[] {
  const d = opts.direction;
  const startFlip = from.flip;
  const endFlip = to.flip + 360 * opts.turns * d;
  const mixFlip = (f: number) => startFlip + (endFlip - startFlip) * f;
  const mixX = (f: number) => from.x + (to.x - from.x) * f;
  const wobble = 9 * d;
  const pose = (x: number, y: number, rz: number, flip: number) =>
    `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateZ(${rz.toFixed(1)}deg) rotateX(${flip.toFixed(1)}deg)`;

  return [
    { offset: 0, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)', transform: pose(from.x, from.y, from.rz, startFlip) },
    {
      offset: 0.2,
      easing: 'cubic-bezier(0.4, 0, 0.6, 1)',
      transform: pose(mixX(0.32) + wobble, -opts.lift * 0.94, from.rz + 52 * d, mixFlip(0.36)),
    },
    {
      offset: 0.42,
      easing: 'cubic-bezier(0.5, 0, 0.82, 0.9)',
      transform: pose(mixX(0.86) - wobble * 0.4, -opts.lift * 0.2, to.rz - 20 * d, mixFlip(0.8)),
    },
    { offset: 0.58, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', transform: pose(to.x, to.y, to.rz, endFlip) },
    { offset: 0.7, easing: 'cubic-bezier(0.5, 0, 0.8, 0.9)', transform: pose(to.x, to.y - 24, to.rz + 6 * d, endFlip) },
    { offset: 0.8, easing: 'ease-out', transform: pose(to.x, to.y, to.rz, endFlip) },
    { offset: 0.88, easing: 'ease-in', transform: pose(to.x, to.y - 8, to.rz - 2.5 * d, endFlip) },
    { offset: 1, transform: pose(to.x, to.y, to.rz, endFlip) },
  ];
}
