import { isWalkable } from "./map.js";

export const directions = [
  { label: "北", dx: 0, dz: -1 },
  { label: "東", dx: 1, dz: 0 },
  { label: "南", dx: 0, dz: 1 },
  { label: "西", dx: -1, dz: 0 },
];

export function createPlayer(start) {
  return { ...start, direction: 0 };
}

export function getNextPlayer(map, player, { step = 0, turn = 0 }) {
  if (turn) {
    const direction = (player.direction + turn + directions.length) % directions.length;
    return { ...player, direction };
  }

  const { dx, dz } = directions[player.direction];
  const x = player.x + dx * step;
  const z = player.z + dz * step;
  return isWalkable(map, x, z) ? { x, z, direction: player.direction } : null;
}
