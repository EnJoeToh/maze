import { MathUtils, PerspectiveCamera } from "three";
import { TILE_SIZE } from "./maze.js";

const EYE_HEIGHT = 1.55;

export function createCamera() {
  return new PerspectiveCamera(67, 1, 0.06, 32);
}

export function setCameraPose(camera, from, to = from, turn = 0, progress = 1) {
  const eased = progress * progress * (3 - 2 * progress);

  camera.position.set(
    MathUtils.lerp(from.x, to.x, eased) * TILE_SIZE,
    EYE_HEIGHT,
    MathUtils.lerp(from.z, to.z, eased) * TILE_SIZE,
  );

  // Use the signed turn so crossing north still rotates exactly 90 degrees.
  camera.rotation.y = -(from.direction + turn * eased) * Math.PI / 2;
}
