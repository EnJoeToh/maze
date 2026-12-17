import { directions } from "./player.js";

const SIZE = 192;
const CENTER = SIZE / 2;
const CELL_SIZE = 22;
const REACH = Math.ceil(CENTER / CELL_SIZE + 0.5);
const SEEN = 1;
const VISITED = 2;

export function createRadar(canvas, map) {
  const context = canvas.getContext("2d");
  context.setTransform(canvas.width / SIZE, 0, 0, canvas.height / SIZE, 0, 0);
  const explored = map.rows.map((row) => new Uint8Array(row.length));

  function visit({ x, z }) {
    explored[z][x] = VISITED;
    for (const { dx, dz } of directions) {
      const row = explored[z + dz];
      const column = x + dx;
      if (row?.[column] === 0) row[column] = SEEN;
    }
  }

  function draw(x, z, bearing) {
    context.clearRect(0, 0, SIZE, SIZE);
    context.strokeStyle = "#90b09d42";
    context.lineWidth = 1;
    for (const radius of [30, 58, 86]) {
      context.beginPath();
      context.arc(CENTER, CENTER, radius, 0, 2 * Math.PI);
      context.stroke();
    }

    const firstRow = Math.max(0, Math.floor(z) - REACH);
    const lastRow = Math.min(explored.length - 1, Math.ceil(z) + REACH);
    const firstColumn = Math.max(0, Math.floor(x) - REACH);
    const lastColumn = Math.min(explored[0].length - 1, Math.ceil(x) + REACH);

    for (let row = firstRow; row <= lastRow; row += 1) {
      for (let column = firstColumn; column <= lastColumn; column += 1) {
        const discovery = explored[row][column];
        if (!discovery) continue;

        const tile = map.rows[row][column];
        const left = CENTER + (column - x - 0.5) * CELL_SIZE;
        const top = CENTER + (row - z - 0.5) * CELL_SIZE;
        context.fillStyle = tile === "#" ? "#293437" : "#314741";
        if (discovery === VISITED) context.fillStyle = "#4c7164";
        context.fillRect(left + 1, top + 1, CELL_SIZE - 2, CELL_SIZE - 2);

        if (tile === "G") {
          context.fillStyle = "#8ee1a5";
          context.beginPath();
          context.arc(left + CELL_SIZE / 2, top + CELL_SIZE / 2, 4, 0, 2 * Math.PI);
          context.fill();
        }
      }
    }

    context.save();
    context.translate(CENTER, CENTER);
    context.rotate(bearing);
    context.beginPath();
    context.moveTo(0, -11);
    context.lineTo(8, 8);
    context.lineTo(0, 4);
    context.lineTo(-8, 8);
    context.closePath();
    context.strokeStyle = "#18211d";
    context.lineWidth = 3;
    context.lineJoin = "round";
    context.stroke();
    context.fillStyle = "#e3bf80";
    context.fill();
    context.restore();
  }

  return { visit, draw };
}
