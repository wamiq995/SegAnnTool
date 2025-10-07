export function polygonArea(points: {x:number,y:number}[]): number {
  if (!points || points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    sum += points[i].x * points[j].y - points[j].x * points[i].y;
  }
  return Math.abs(sum) / 2;
}

export function multiPolygonArea(polygons: { points: {x:number,y:number}[] }[]): number {
  return polygons.reduce((acc, p) => acc + polygonArea(p.points), 0);
}

