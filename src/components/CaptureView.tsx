import { useEffect, useRef, useState } from 'react';
import { Camera, Download, ImagePlus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { formatCoordinates } from '../domain/geo';
import type {
  CameraOverlayMode,
  GalleryPhoto,
  GeoCoordinates,
  OrderRecord,
  StoreLocation,
} from '../domain/types';

interface CaptureViewProps {
  gallery: GalleryPhoto[];
  orders: OrderRecord[];
  activeStore: StoreLocation;
  coordinates: GeoCoordinates | null;
  onAddPhoto: (photo: GalleryPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onTagPhotoToOrder: (photoId: string, orderId: string) => void;
}

const OVERLAY_OPTIONS: { id: CameraOverlayMode; label: string; description: string }[] = [
  {
    id: 'pickup-checkin',
    label: 'Pickup Check-In',
    description: 'Alignment reticle with store counter & GPS stamp',
  },
  {
    id: 'dish-stamp',
    label: 'Dish Card Stamp',
    description: 'Editorial tasting frame with timestamp badge',
  },
  {
    id: 'clean',
    label: 'Clean Frame',
    description: 'Unannotated raw sensor capture',
  },
];

export function CaptureView({
  gallery,
  orders,
  activeStore,
  coordinates,
  onAddPhoto,
  onDeletePhoto,
  onTagPhotoToOrder,
}: CaptureViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const simCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraMode, setCameraMode] = useState<'idle' | 'live' | 'simulated'>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [overlayMode, setOverlayMode] = useState<CameraOverlayMode>('pickup-checkin');
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const [inspectedPhoto, setInspectedPhoto] = useState<GalleryPhoto | null>(null);

  // Stop active camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Simulated viewfinder animation loop when hardware camera isn't active
  useEffect(() => {
    if (cameraMode !== 'simulated') return;
    const canvas = simCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const draw = () => {
      frame += 1;
      const w = canvas.width;
      const h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#272C28');
      grad.addColorStop(1, '#151816');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural counter grain & sunlight angle
      ctx.fillStyle = 'rgba(247, 248, 247, 0.05)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.68);
      ctx.lineTo(w, h * 0.56);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      const offsetX = Math.sin(frame * 0.02) * 18;
      // Ceramic saucer shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(w / 2 + offsetX + 10, h * 0.54 + 10, 96, 62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ceramic saucer
      ctx.fillStyle = '#DCE0DC';
      ctx.beginPath();
      ctx.ellipse(w / 2 + offsetX, h * 0.52, 92, 58, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cup handle
      ctx.strokeStyle = '#ECEFEB';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w / 2 + offsetX + 60, h * 0.52, 18, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      // Ceramic cup rim
      ctx.fillStyle = '#F7F8F7';
      ctx.beginPath();
      ctx.arc(w / 2 + offsetX, h * 0.5, 56, 0, Math.PI * 2);
      ctx.fill();

      // Crema & latte art
      ctx.fillStyle = '#8C5A37';
      ctx.beginPath();
      ctx.arc(w / 2 + offsetX, h * 0.5, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F5EFE6';
      ctx.beginPath();
      ctx.ellipse(w / 2 + offsetX, h * 0.49, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8C5A37';
      ctx.beginPath();
      ctx.ellipse(w / 2 + offsetX, h * 0.48, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.fillText('SIMULATED OPTICAL FEED · 960×540', 24, 34);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [cameraMode]);

  async function startCamera(nextFacing = facingMode) {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMode('simulated');
      setCameraNotice(
        'Camera API unavailable in this environment. Running simulated viewfinder so overlays and gallery capture remain testable.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraMode('live');
      setCameraNotice(null);
    } catch {
      setCameraMode('simulated');
      setCameraNotice(
        'No physical camera stream granted. Switched to simulated viewfinder so you can still test overlay compositing and gallery storage.'
      );
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraMode('idle');
  }

  function handleFlipCamera() {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (cameraMode === 'live') {
      void startCamera(next);
    }
  }

  function renderOverlayToCanvas(ctx: CanvasRenderingContext2D, width: number, height: number) {
    if (overlayMode === 'clean') return;

    const coordText = coordinates
      ? formatCoordinates(coordinates.lat, coordinates.lng)
      : '37.7955° N, 122.3937° W';

    if (overlayMode === 'pickup-checkin') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      const pad = 48;
      const corner = 34;

      // Viewfinder corner brackets
      ctx.beginPath();
      ctx.moveTo(pad, pad + corner);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + corner, pad);

      ctx.moveTo(width - pad - corner, pad);
      ctx.lineTo(width - pad, pad);
      ctx.lineTo(width - pad, pad + corner);

      ctx.moveTo(pad, height - pad - corner);
      ctx.lineTo(pad, height - pad);
      ctx.lineTo(pad + corner, height - pad);

      ctx.moveTo(width - pad - corner, height - pad);
      ctx.lineTo(width - pad, height - pad);
      ctx.lineTo(width - pad, height - pad - corner);
      ctx.stroke();

      ctx.fillStyle = 'rgba(20, 23, 21, 0.78)';
      ctx.fillRect(pad, height - 92, width - pad * 2, 54);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`PICKUP CHECK-IN · ${activeStore.name}`, pad + 16, height - 67);
      ctx.font = '400 13px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#D4DCD7';
      ctx.fillText(`${coordText} · ${new Date().toLocaleTimeString()}`, pad + 16, height - 47);
    } else if (overlayMode === 'dish-stamp') {
      ctx.fillStyle = 'rgba(27, 77, 62, 0.9)';
      ctx.fillRect(32, 32, 320, 62);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 17px "Fraunces", serif';
      ctx.fillText('Roast & Crumb Tasting Note', 48, 59);
      ctx.font = '400 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#DCE6E1';
      ctx.fillText(`${activeStore.neighborhood} · ${coordText}`, 48, 80);
    }
  }

  function handleSnapPhoto() {
    if (cameraMode === 'idle') {
      setCameraMode('simulated');
      return;
    }

    const outCanvas = document.createElement('canvas');
    outCanvas.width = 960;
    outCanvas.height = 540;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    if (cameraMode === 'live' && videoRef.current) {
      ctx.drawImage(videoRef.current, 0, 0, outCanvas.width, outCanvas.height);
    } else if (simCanvasRef.current) {
      ctx.drawImage(simCanvasRef.current, 0, 0, outCanvas.width, outCanvas.height);
    } else {
      ctx.fillStyle = '#141715';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    }

    renderOverlayToCanvas(ctx, outCanvas.width, outCanvas.height);

    const dataUrl = outCanvas.toDataURL('image/png');
    onAddPhoto({
      id: `photo-${Date.now()}`,
      dataUrl,
      caption:
        overlayMode === 'pickup-checkin'
          ? `Pickup check-in at ${activeStore.neighborhood}`
          : overlayMode === 'dish-stamp'
            ? `Tasting photo at ${activeStore.name}`
            : 'Raw camera capture',
      createdAt: new Date().toISOString(),
      source: 'camera',
      overlayMode,
      coordinates: coordinates ? { lat: coordinates.lat, lng: coordinates.lng } : undefined,
    });
  }

  function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onAddPhoto({
            id: `upload-${Date.now()}-${idx}`,
            dataUrl: reader.result,
            caption: file.name,
            createdAt: new Date().toISOString(),
            source: 'upload',
            overlayMode: 'clean',
            coordinates: coordinates
              ? { lat: coordinates.lat, lng: coordinates.lng }
              : undefined,
          });
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col gap-4 border-b border-[#E4E7E4] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[#555D57]">
            MediaDevices Camera API &amp; Device Gallery
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#141715]">
            Pickup Check-In &amp; Photo Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#555D57]">
            Stream the device camera with live HTML5 canvas overlays, snap composite pickup stamps,
            or import photos directly from your device gallery.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="sr-only"
            id="gallery-file-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E7E4] bg-white px-4 py-2 text-sm font-medium text-[#141715] hover:bg-[#EFF2EF]"
          >
            <Upload className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
            <span>Import from Gallery</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Viewfinder & Overlay Studio */}
        <section className="rounded-3xl border border-[#E4E7E4] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#141715]">
            {cameraMode === 'idle' && (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
                <Camera className="h-10 w-10 text-[#A3B1A8]" aria-hidden="true" />
                <p className="mt-3 font-display text-xl font-medium">Camera Viewfinder Ready</p>
                <p className="mt-1 max-w-sm text-xs text-[#D4DCD7]">
                  Start the optical feed to preview live HUD overlays and capture composite PNG
                  stamps.
                </p>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1B4D3E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#143B2F]"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Start Camera Feed</span>
                </button>
              </div>
            )}

            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraMode === 'live' ? 'block' : 'hidden'}`}
            />

            <canvas
              ref={simCanvasRef}
              width={960}
              height={540}
              className={`h-full w-full object-cover ${
                cameraMode === 'simulated' ? 'block' : 'hidden'
              }`}
            />

            {/* Live Interactive Overlay Layer */}
            {cameraMode !== 'idle' && overlayMode === 'pickup-checkin' && (
              <div className="pointer-events-none absolute inset-4 flex flex-col justify-between">
                <div className="flex justify-between">
                  <div className="h-7 w-7 border-l-2 border-t-2 border-white/85" />
                  <div className="h-7 w-7 border-r-2 border-t-2 border-white/85" />
                </div>
                <div className="rounded-xl bg-[#141715]/80 px-4 py-2.5 text-white backdrop-blur-xs">
                  <p className="text-xs font-semibold">PICKUP CHECK-IN · {activeStore.name}</p>
                  <p className="font-mono text-[11px] text-[#D4DCD7] tabular-nums">
                    {coordinates
                      ? formatCoordinates(coordinates.lat, coordinates.lng)
                      : '37.7955° N, 122.3937° W'}{' '}
                    · {activeStore.pickupCounter}
                  </p>
                </div>
              </div>
            )}

            {cameraMode !== 'idle' && overlayMode === 'dish-stamp' && (
              <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-[#1B4D3E]/90 px-4 py-2.5 text-white">
                <p className="font-display text-sm font-semibold">Roast &amp; Crumb Tasting Note</p>
                <p className="font-mono text-[11px] text-[#DCE6E1]">{activeStore.neighborhood}</p>
              </div>
            )}
          </div>

          {cameraNotice && (
            <p className="mt-3 rounded-xl bg-[#EFF2EF] px-3.5 py-2.5 text-xs text-[#555D57]">
              {cameraNotice}
            </p>
          )}

          {/* Overlay Selector & Shutter Controls */}
          <div className="mt-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {OVERLAY_OPTIONS.map((opt) => {
                const active = overlayMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOverlayMode(opt.id)}
                    className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#141715] text-white'
                        : 'border border-[#E4E7E4] bg-[#F7F8F7] text-[#555D57] hover:text-[#141715]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EFF2EF] pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  aria-label="Toggle front or rear camera"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E4E7E4] bg-white px-3.5 py-2 text-xs font-medium text-[#141715] whitespace-nowrap shrink-0 hover:bg-[#EFF2EF]"
                >
                  <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{facingMode === 'environment' ? 'Rear Camera' : 'Front Camera'}</span>
                </button>

                {cameraMode !== 'idle' && (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#E4E7E4] bg-white px-3.5 py-2 text-xs font-medium text-[#555D57] whitespace-nowrap shrink-0 hover:text-[#141715]"
                  >
                    Stop Feed
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSnapPhoto}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1B4D3E] px-5 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#143B2F]"
              >
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{cameraMode === 'idle' ? 'Open Viewfinder' : 'Snap Photo'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="rounded-3xl border border-[#E4E7E4] bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#141715]">
              Device Gallery ({gallery.length})
            </h2>
            <ImagePlus className="h-5 w-5 text-[#1B4D3E]" aria-hidden="true" />
          </div>

          {gallery.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#E4E7E4] bg-[#F7F8F7] p-8 text-center">
              <p className="text-sm font-medium text-[#141715]">No captured or imported photos</p>
              <p className="mt-1 text-xs text-[#555D57]">
                Snap a photo from the viewfinder or import from device storage to tag an order.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {gallery.map((photo) => (
                <article
                  key={photo.id}
                  className="overflow-hidden rounded-2xl border border-[#E4E7E4] bg-[#F7F8F7]"
                >
                  <button
                    type="button"
                    onClick={() => setInspectedPhoto(photo)}
                    className="block aspect-video w-full overflow-hidden bg-[#141715]"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.caption}
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-[#141715]">{photo.caption}</p>
                    <p className="mt-0.5 text-[11px] text-[#555D57]">
                      {photo.source === 'camera' ? 'Camera' : 'Imported'}
                      {photo.orderId ? ` · #${photo.orderId}` : ''}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <select
                        aria-label={`Tag photo ${photo.caption} to order`}
                        value={photo.orderId ?? ''}
                        onChange={(e) => {
                          if (e.target.value) onTagPhotoToOrder(photo.id, e.target.value);
                        }}
                        className="min-h-[34px] max-w-[115px] rounded-lg border border-[#E4E7E4] bg-white px-2 text-[11px] text-[#141715]"
                      >
                        <option value="">Attach order...</option>
                        {orders.map((ord) => (
                          <option key={ord.id} value={ord.id}>
                            #{ord.id}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => onDeletePhoto(photo.id)}
                        aria-label={`Delete photo ${photo.caption}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A62626] hover:bg-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Photo Inspection Lightbox */}
      {inspectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo inspection"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white p-5">
            <div className="flex items-center justify-between pb-3">
              <div>
                <p className="text-sm font-semibold text-[#141715]">{inspectedPhoto.caption}</p>
                <p className="font-mono text-xs text-[#555D57]">
                  {new Date(inspectedPhoto.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedPhoto(null)}
                aria-label="Close photo preview"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E7E4] text-[#141715]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={inspectedPhoto.dataUrl}
              alt={inspectedPhoto.caption}
              className="aspect-video w-full rounded-2xl bg-[#141715] object-contain"
            />
            <div className="mt-4 flex justify-end gap-2">
              <a
                href={inspectedPhoto.dataUrl}
                download={`${inspectedPhoto.id}.png`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#143B2F]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PNG</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
