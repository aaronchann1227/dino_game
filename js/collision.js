export function shrinkBox(box, margin) {
  return { x: box.x + margin, y: box.y + margin, w: box.w - margin * 2, h: box.h - margin * 2 };
}

export function aabbIntersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function checkCollisions(dinoBox, obstacles) {
  const dino = shrinkBox(dinoBox, 8);
  for (const obs of obstacles) {
    if (aabbIntersects(dino, shrinkBox(obs.getHitbox(), 8))) return obs;
  }
  return null;
}
