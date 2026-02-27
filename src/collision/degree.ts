/**
 * Returns the impact angle in degrees (0-360)
 */
export const getCollisionDegree = (res: SAT.Response): number => {
  const deg = Math.atan2(-res.overlapV.y, -res.overlapV.x) * (180 / Math.PI);
  return Math.round(deg < 0 ? deg + 360 : deg);
};

/**
 * Translates a degree into a custom zone name
 */
export const translateCollision = (degree: number, zones: { name: string, range: [number, number] }[]) => {
  const match = zones.find(z => {
    const [min, max] = z.range;
    // Handle the 360/0 wrap-around
    return min > max ? (degree >= min || degree <= max) : (degree >= min && degree <= max);
  });
  return match ? match.name : 'unknown';
};
