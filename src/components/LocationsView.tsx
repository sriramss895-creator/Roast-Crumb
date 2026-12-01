import { useEffect, useRef, useState } from 'react';
import { Check, Compass, Crosshair, MapPin, Navigation } from 'lucide-react';
import { COORDINATE_PRESETS, STORE_LOCATIONS } from '../domain/data';
import { formatCoordinates, rankStoresByDistance } from '../domain/geo';
import type { GeoCoordinates } from '../domain/types';

interface LocationsViewProps {
  coordinates: GeoCoordinates | null;
  selectedStoreId: string;
  onSetCoordinates: (coords: GeoCoordinates) => void;
  onSelectStore: (storeId: string) => void;
}

export function LocationsView({
  coordinates,
  selectedStoreId,
  onSetCoordinates,
  onSelectStore,
}: LocationsViewProps) {
  const [geoLoading, setGeoLoading] = useState(false);
  const [watching, setWatching] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  function handleAcquireGps() {
    if (!('geolocation' in navigator)) {
      setGeoError('Geolocation API is not available in this browser.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        onSetCoordinates({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracyMeters: Math.round(position.coords.accuracy),
          source: 'gps',
          label: 'Device GPS Fix',
          updatedAt: new Date(position.timestamp).toISOString(),
        });
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. Enable browser location access or pick a neighborhood coordinate preset below.'
            : `Unable to read GPS fix (${err.message}). Use a neighborhood preset below.`
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  }

  function toggleWatchPosition() {
    if (!('geolocation' in navigator)) {
      setGeoError('Geolocation API is not available in this browser.');
      return;
    }

    if (watching && watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setWatching(false);
      return;
    }

    setGeoError(null);
    const id = navigator.geolocation.watchPosition(
      (position) => {
        onSetCoordinates({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracyMeters: Math.round(position.coords.accuracy),
          source: 'gps',
          label: 'Live GPS Stream',
          updatedAt: new Date(position.timestamp).toISOString(),
        });
      },
      (err) => {
        setGeoError(`Live watch stopped: ${err.message}`);
        setWatching(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    watchIdRef.current = id;
    setWatching(true);
  }

  function applyPreset(preset: (typeof COORDINATE_PRESETS)[number]) {
    setGeoError(null);
    onSetCoordinates({
      lat: preset.lat,
      lng: preset.lng,
      accuracyMeters: 12,
      source: 'preset',
      label: preset.label,
      updatedAt: new Date().toISOString(),
    });
  }

  const rankedStores = rankStoresByDistance(STORE_LOCATIONS, coordinates);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="border-b border-[#E4E7E4] pb-6">
        <p className="text-xs font-medium text-[#555D57]">Geolocation Hardware Integration</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#141715]">
          Kitchens &amp; Pickup Locator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#555D57]">
          Acquire real device latitude and longitude via <code className="font-mono text-xs">navigator.geolocation</code> to rank cafes by Haversine distance and walking ETA.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Hardware Coordinates Panel */}
        <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#141715]">
              Device Coordinates
            </h2>
            <Compass className="h-5 w-5 text-[#1B4D3E]" aria-hidden="true" />
          </div>

          <div className="mt-4 rounded-2xl bg-[#EFF2EF] p-4">
            {coordinates ? (
              <dl className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#555D57]">Coordinate Fix</dt>
                  <dd className="font-mono font-semibold text-[#141715] tabular-nums">
                    {formatCoordinates(coordinates.lat, coordinates.lng)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#555D57]">Raw Lat / Lng</dt>
                  <dd className="font-mono text-[#141715] tabular-nums">
                    {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#555D57]">Accuracy Radius</dt>
                  <dd className="font-mono text-[#141715] tabular-nums">
                    ±{coordinates.accuracyMeters} m
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#555D57]">Source</dt>
                  <dd className="font-medium text-[#1B4D3E]">
                    {coordinates.label ?? coordinates.source.toUpperCase()}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-[#555D57]">
                No coordinate fix acquired yet. Request live GPS or pick a test coordinate below.
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAcquireGps}
              disabled={geoLoading}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#143B2F] disabled:opacity-60"
            >
              <Crosshair className="h-4 w-4" aria-hidden="true" />
              <span>{geoLoading ? 'Acquiring Fix...' : 'Use GPS Coordinates'}</span>
            </button>
            <button
              type="button"
              onClick={toggleWatchPosition}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                watching
                  ? 'border-[#1B4D3E] bg-[#EFF2EF] text-[#1B4D3E]'
                  : 'border-[#E4E7E4] bg-white text-[#141715] hover:bg-[#EFF2EF]'
              }`}
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <span>{watching ? 'Stop Watch' : 'Watch Live'}</span>
            </button>
          </div>

          {geoError && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[#9A5B13]/30 bg-[#9A5B13]/5 p-3 text-xs text-[#9A5B13]"
            >
              {geoError}
            </p>
          )}

          <div className="mt-6 border-t border-[#E4E7E4] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#555D57]">
              Neighborhood Coordinate Presets
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2">
              {COORDINATE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3.5 py-2 text-left text-xs transition-colors hover:bg-[#EFF2EF]"
                >
                  <span className="font-medium text-[#141715]">{preset.label}</span>
                  <span className="font-mono text-[#555D57] tabular-nums">
                    {preset.lat.toFixed(4)}, {preset.lng.toFixed(4)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Ranked Store List */}
        <section className="space-y-4 lg:col-span-7" aria-label="Ranked cafe locations">
          {rankedStores.map(({ store, distanceKm, walkMinutes, courierMinutes }, index) => {
            const isSelected = store.id === selectedStoreId;
            return (
              <article
                key={store.id}
                className={`rounded-3xl border p-6 transition-colors ${
                  isSelected
                    ? 'border-[#1B4D3E] bg-white'
                    : 'border-[#E4E7E4] bg-white hover:border-[#555D57]/40'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#555D57]">
                      <span>{store.neighborhood}</span>
                      <span aria-hidden="true">·</span>
                      <span>{store.hours}</span>
                      {coordinates && index === 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1B4D3E]">Nearest Location</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-[#141715]">
                      {store.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-[#555D57]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#1B4D3E]" aria-hidden="true" />
                      <span>{store.address}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStore(store.id)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#1B4D3E] text-white'
                        : 'border border-[#E4E7E4] bg-[#F7F8F7] text-[#141715] hover:bg-[#EFF2EF]'
                    }`}
                  >
                    {isSelected && <Check className="h-4 w-4" aria-hidden="true" />}
                    <span>{isSelected ? 'Selected Store' : 'Set Pickup Store'}</span>
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#EFF2EF] pt-4 text-xs">
                  <div>
                    <p className="text-[#555D57]">Haversine Distance</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#141715] tabular-nums">
                      {coordinates ? `${distanceKm.toFixed(2)} km` : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#555D57]">Walk ETA</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#141715] tabular-nums">
                      {coordinates ? `${walkMinutes} min` : `${store.prepLoadMinutes} min prep`}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#555D57]">Courier ETA</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#141715] tabular-nums">
                      {coordinates ? `${courierMinutes} min` : '—'}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
