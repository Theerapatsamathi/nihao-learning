import { canStandWindward, restoreWindwardPosition } from './windward-world.js';

const approach = (current, target, dt, tau) => target + (current - target) * Math.exp(-dt / tau);
const wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
export function createWindwardMotion(x, z) {
  return { ...restoreWindwardPosition(x, z), vx: 0, vz: 0, speed: 0, phase: 0, blend: 0, runBlend: 0, heading: 0, lean: 0, accessory: 0, elapsed: 0, distance: 0, action: '', actionAge: 10 };
}

export function resetWindwardMotion(motion, x, z) {
  Object.assign(motion, createWindwardMotion(x, z));
}

export function stepWindwardMotion(motion, input, seconds, { running = false, paused = false } = {}) {
  // Subdivide elapsed time: speed and collision remain stable at 30/60/120Hz,
  // and a suspended tab cannot teleport the player through the river.
  let remaining = Math.min(.08, Math.max(0, seconds));
  let distance = 0;
  const length = Math.hypot(input?.x || 0, input?.z || 0);
  const dx = !paused && length ? input.x / Math.max(1, length) : 0;
  const dz = !paused && length ? input.z / Math.max(1, length) : 0;
  while (remaining > 1e-7) {
    const dt = Math.min(1 / 240, remaining); remaining -= dt;
    const targetSpeed = running ? 5.05 : 3.25;
    if (paused) { motion.vx = 0; motion.vz = 0; }
    else {
      const tau = length ? .075 : .065;
      motion.vx = approach(motion.vx, dx * targetSpeed, dt, tau);
      motion.vz = approach(motion.vz, dz * targetSpeed, dt, tau);
      if (!length && Math.hypot(motion.vx, motion.vz) < .015) { motion.vx = 0; motion.vz = 0; }
    }
    const oldX = motion.x, oldZ = motion.z;
    const nextX = oldX + motion.vx * dt, nextZ = oldZ + motion.vz * dt;
    // Full diagonal first, then slide along a blocked edge. No corner cutting.
    if (canStandWindward(nextX, nextZ)) { motion.x = nextX; motion.z = nextZ; }
    else {
      if (canStandWindward(nextX, oldZ)) motion.x = nextX;
      if (canStandWindward(motion.x, nextZ)) motion.z = nextZ;
    }
    const moved = Math.hypot(motion.x - oldX, motion.z - oldZ);
    distance += moved;
    const actualSpeed = moved / dt;
    motion.speed = approach(motion.speed, actualSpeed, dt, .055);
    motion.blend = approach(motion.blend, Math.min(1, actualSpeed / 1.5), dt, .09);
    motion.runBlend = approach(motion.runBlend, running && length ? 1 : 0, dt, .15);
    // Foot phase follows travelled distance, not the wall clock. Stopping never
    // resets the gait abruptly; the pose blends down with its phase preserved.
    motion.phase += moved / (running ? 1.36 : 1.08) * Math.PI * 2;
    if (length && !paused) motion.heading += wrapAngle(Math.atan2(dx, -dz) - motion.heading) * (1 - Math.exp(-dt / .085));
    motion.lean = approach(motion.lean, dx * .085 * Math.min(1, actualSpeed / 3), dt, .11);
    motion.accessory = approach(motion.accessory, -motion.lean * 2 + Math.sin(motion.phase - .65) * motion.blend * .09, dt, .17);
    motion.elapsed += dt; motion.actionAge += dt;
  }
  motion.distance += distance;
  motion.heading = wrapAngle(motion.heading);
  return distance;
}

export function updateWindwardCamera(view, motion, seconds, camera, reduced = false) {
  const dt = Math.min(.08, Math.max(0, seconds));
  if (camera.x !== undefined) {
    view.cameraX = approach(view.cameraX, camera.x, dt, reduced ? .01 : .18);
    view.cameraZ = approach(view.cameraZ, camera.z, dt, reduced ? .01 : .18);
    return;
  }
  const aheadX = motion.x + motion.vx * .07, aheadZ = motion.z + motion.vz * .07;
  // A quiet dead zone keeps the world still during small movements and idle.
  const deadX = .72, deadZ = .45;
  const offsetX = aheadX - view.cameraX, offsetZ = aheadZ - view.cameraZ;
  const targetX = Math.abs(offsetX) > deadX ? aheadX - Math.sign(offsetX) * deadX : view.cameraX;
  const targetZ = Math.abs(offsetZ) > deadZ ? aheadZ - Math.sign(offsetZ) * deadZ : view.cameraZ;
  view.cameraX = approach(view.cameraX, targetX, dt, reduced ? .025 : .12);
  view.cameraZ = approach(view.cameraZ, targetZ, dt, reduced ? .025 : .12);
}

export function triggerWindwardAction(motion, action) { motion.action = action; motion.actionAge = 0; }
