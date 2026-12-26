export type Point = { lat: number; lng: number };

function radians({ lat, lng }: Point) {
  if (!(Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
        Number.isFinite(lng) && lng >= -180 && lng <= 180)) throw new RangeError('Invalid point');
  return { latitude: lat * Math.PI / 180, longitude: lng * Math.PI / 180 };
}

export function distanceKm(origin: Point, destination: Point) {
  const a = radians(origin);
  const b = radians(destination);
  const hav = (angle: number) => Math.sin(angle / 2) ** 2;
  const h = hav(a.latitude - b.latitude) +
    Math.cos(a.latitude) * Math.cos(b.latitude) * hav(a.longitude - b.longitude);
  const angle = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return 6371 * angle;
}

export function etaMinutes(origin: Point, destination: Point, preparation: number) {
  if (preparation < 0 || !Number.isFinite(preparation)) throw new RangeError('Invalid prep time');
  const travel = distanceKm(origin, destination) * 3; // 20 km/h
  return Math.ceil(travel) + preparation;
}
