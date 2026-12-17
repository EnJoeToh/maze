export async function loadMap(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`マップを読み込めませんでした (${response.status})。`);
  }

  return parseMap(await response.text());
}

export function parseMap(source) {
  const rows = source.replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\n");
  const width = rows[0].length;
  let start;
  let goals = 0;

  for (const [z, row] of rows.entries()) {
    if (row.length !== width || !/^[#.SG]+$/.test(row)) {
      throw new Error(`マップの${z + 1}行目に行幅の違い、または無効な文字があります。`);
    }

    for (let x = 0; x < width; x += 1) {
      if (row[x] === "S") {
        if (start) throw new Error("マップの初期位置は1つ指定してください。");
        start = { x, z };
      }
      if (row[x] === "G") goals += 1;
    }
  }

  if (!start || goals !== 1) {
    throw new Error("マップには初期位置とゴールが1つずつ必要です。");
  }

  return { rows, start };
}

export function isWalkable(map, x, z) {
  const tile = map.rows[z]?.[x];
  return tile !== undefined && tile !== "#";
}
