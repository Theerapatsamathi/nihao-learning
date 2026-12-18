export const WINDWARD_TILE = 64;
export const WINDWARD_BRIDGES = new Set([2, 5, 9]);
export const WINDWARD_TREES = [[-7, 2], [-6, 5], [-5, 7], [-2, 6], [-7, 10], [2, 7], [6, 1], [8, 4], [6, 7], [9, 9], [7, 11]];
const treeKeys = new Set(WINDWARD_TREES.map(([x, z]) => `${x},${z}`));

export function canWalkWindward(x, z) {
  return Number.isInteger(x) && Number.isInteger(z) && x >= -8 && x <= 9 && z >= -3 && z <= 12 &&
    (x !== 4 || WINDWARD_BRIDGES.has(z)) && !treeKeys.has(`${x},${z}`);
}

// A small circle at the feet collides with the existing tile topology. Rendering
// and saved positions are continuous; legacy integer map coordinates still work.
export function canStandWindward(x, z, radius = .19) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < -8.5 + radius || x > 9.5 - radius || z < -3.5 + radius || z > 12.5 - radius) return false;
  for (let tz = Math.floor(z - radius + .5); tz <= Math.floor(z + radius + .5); tz++) {
    for (let tx = Math.floor(x - radius + .5); tx <= Math.floor(x + radius + .5); tx++) {
      if (canWalkWindward(tx, tz)) continue;
      const px = Math.max(tx - .5, Math.min(tx + .5, x));
      const pz = Math.max(tz - .5, Math.min(tz + .5, z));
      if ((x - px) ** 2 + (z - pz) ** 2 < radius ** 2 - 1e-9) return false;
    }
  }
  return true;
}

export function restoreWindwardPosition(x, z) {
  if (canStandWindward(x, z)) return { x, z };
  const cx = Math.max(-8, Math.min(9, Math.round(Number(x) || 0)));
  const cz = Math.max(-3, Math.min(12, Math.round(Number(z) || 0)));
  for (let r = 0; r <= 18; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (Math.abs(dx) + Math.abs(dz) === r && canWalkWindward(cx + dx, cz + dz)) return { x: cx + dx, z: cz + dz };
  }
  return { x: 0, z: -1 };
}

export function findWindwardNearby(entities, position, previous = null) {
  const candidates = entities.map(entity => ({ entity, distance: Math.hypot(entity.x - position.x, entity.z - position.z) }))
    .filter(({ entity, distance }) => distance <= (entity.id === previous?.id ? 1.18 : 1.08))
    .sort((a, b) => a.distance - b.distance);
  return candidates[0]?.entity;
}
