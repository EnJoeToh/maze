import * as THREE from "three";

export const TILE_SIZE = 3.2;
const CEILING_HEIGHT = 3;

function makeWallFactory() {
  const bodyGeometry = new THREE.BoxGeometry(TILE_SIZE, CEILING_HEIGHT, TILE_SIZE);
  const trimGeometry = new THREE.BoxGeometry(TILE_SIZE + 0.06, 0.15, TILE_SIZE + 0.06);
  const stone = new THREE.MeshStandardMaterial({ color: 0x586169 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x3b464e });

  return () => {
    const wall = new THREE.Group();
    const body = new THREE.Mesh(bodyGeometry, stone);
    body.position.y = CEILING_HEIGHT / 2;
    wall.add(body);

    for (const y of [0.1, CEILING_HEIGHT - 0.1]) {
      const band = new THREE.Mesh(trimGeometry, trim);
      band.position.y = y;
      wall.add(band);
    }

    return wall;
  };
}

function makePassageFactory() {
  const floorGeometry = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE).rotateX(-Math.PI / 2);
  const ceilingGeometry = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE).rotateX(Math.PI / 2);
  const paving = [0x3d454d, 0x444d56].map((color) => new THREE.MeshStandardMaterial({ color }));
  const ceilingStone = new THREE.MeshStandardMaterial({ color: 0x454e56 });
  const goalStone = new THREE.MeshStandardMaterial({
    color: 0x22745e,
    emissive: 0x154134,
    emissiveIntensity: 0.7,
  });

  return (x, z, tile) => {
    const passage = new THREE.Group();
    const floor = new THREE.Mesh(floorGeometry, tile === "G" ? goalStone : paving[(x + z) % 2]);
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingStone);
    ceiling.position.y = CEILING_HEIGHT;
    passage.add(floor, ceiling);
    return passage;
  };
}

export function buildMaze(map, { createWall = makeWallFactory() } = {}) {
  const maze = new THREE.Group();
  const createPassage = makePassageFactory();

  for (const [z, row] of map.rows.entries()) {
    for (let x = 0; x < row.length; x += 1) {
      const tile = row[x];
      const object = tile === "#" ? createWall() : createPassage(x, z, tile);
      object.position.set(x * TILE_SIZE, 0, z * TILE_SIZE);
      maze.add(object);
    }
  }

  return maze;
}
