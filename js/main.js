import * as THREE from "three";
import { createCamera, setCameraPose } from "./camera.js";
import { bindInputs } from "./input.js";
import { loadMap } from "./map.js";
import { buildMaze, TILE_SIZE } from "./maze.js";
import { createPlayer, directions, getNextPlayer } from "./player.js";
import { createRadar } from "./radar.js";

export async function startGame() {
  const map = await loadMap(new URL("../maps/floor01.txt", import.meta.url));
  const viewport = document.querySelector("#scene");
  const hud = document.querySelector("#hud");
  const coordinates = document.querySelector("#coordinates");
  const heading = document.querySelector("#heading");
  const headingArrow = document.querySelector("#heading-arrow");
  const status = document.querySelector("#status");
  const goalNotice = document.querySelector("#goal-notice");
  const radarElement = document.querySelector("#radar");
  const radar = createRadar(document.querySelector("#radar-map"), map);
  let player = createPlayer(map.start);
  let motion = null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0e13);
  scene.fog = new THREE.Fog(scene.background, 6, 23);
  scene.add(buildMaze(map));
  scene.add(new THREE.HemisphereLight(0xb2c7dc, 0x524536, 0.9));

  const camera = createCamera();
  const playerLight = new THREE.PointLight(0xffdda9, 9, 14);
  playerLight.position.y = 0.45;
  camera.add(playerLight);
  scene.add(camera);
  setCameraPose(camera, player);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", "一人称視点の迷路");
  viewport.append(renderer.domElement);

  function draw() {
    renderer.render(scene, camera);
    radar.draw(camera.position.x / TILE_SIZE, camera.position.z / TILE_SIZE, -camera.rotation.y);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = viewport;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    draw();
  }

  function updateHud() {
    coordinates.textContent = `(${player.x}, ${player.z})`;
    heading.textContent = directions[player.direction].label;
    headingArrow.style.setProperty("--bearing", `${player.direction * 90}deg`);
  }

  function animate(now) {
    const progress = THREE.MathUtils.clamp((now - motion.startedAt) / motion.duration, 0, 1);

    if (progress === 1) {
      player = motion.target;
      if (!motion.turn) {
        radar.visit(player);
        goalNotice.hidden = map.rows[player.z][player.x] !== "G";
      }
      motion = null;
      setCameraPose(camera, player);
      updateHud();
    } else {
      setCameraPose(camera, player, motion.target, motion.turn, progress);
      requestAnimationFrame(animate);
    }

    draw();
  }

  bindInputs(document.querySelector("#touch-controls"), (action) => {
    if (motion) return;

    const target = getNextPlayer(map, player, action);
    if (!target) return;

    motion = {
      target,
      turn: action.turn ?? 0,
      startedAt: performance.now(),
      duration: action.turn ? 160 : 180,
    };
    requestAnimationFrame(animate);
  });

  radar.visit(player);
  resize();
  new ResizeObserver(resize).observe(viewport);
  updateHud();
  hud.hidden = false;
  radarElement.hidden = false;
  status.hidden = true;
}
