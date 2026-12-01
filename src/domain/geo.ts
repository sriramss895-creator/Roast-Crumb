import type { GeoCoordinates, StoreLocation } from './types';

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

export function formatCoordinates(lat: number, lng: number): string {
  const latHem = lat >= 0 ? 'N' : 'S';
  const lngHem = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latHem}, ${Math.abs(lng).toFixed(4)}° ${lngHem}`;
}

export function estimateTravelMinutes(
  distanceKm: number,
  mode: 'walk' | 'courier'
): number {
  const speedKmh = mode === 'walk' ? 4.8 : 22;
  return Math.max(2, Math.round((distanceKm / speedKmh) * 60));
}

export interface RankedStore {
  store: StoreLocation;
  distanceKm: number;
  walkMinutes: number;
  courierMinutes: number;
}

export function rankStoresByDistance(
  stores: StoreLocation[],
  coords: Pick<GeoCoordinates, 'lat' | 'lng'> | null
): RankedStore[] {
  if (!coords) {
    return stores.map((store) => ({
      store,
      distanceKm: 0,
      walkMinutes: store.prepLoadMinutes,
      courierMinutes: store.prepLoadMinutes + 10,
    }));
  }

  return stores
    .map((store) => {
      const distanceKm = haversineDistanceKm(coords.lat, coords.lng, store.lat, store.lng);
      return {
        store,
        distanceKm,
        walkMinutes: estimateTravelMinutes(distanceKm, 'walk'),
        courierMinutes: estimateTravelMinutes(distanceKm, 'courier') + store.prepLoadMinutes,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
