import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Check,
  Copy,
  Layers,
  Redo2,
  ShieldCheck,
  Sliders,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  evaluateFrameMetrics,
  generateBuildProfile,
  type BuildConfigOptions,
  type FrameBudgetReport,
} from '../domain/buildConfig';
import type { TimeTravelStoreState } from '../domain/store';
import type { AppNotification, RuntimeErrorEntry } from '../domain/types';
import {
  queryDevicePermissions,
  requestNotificationAccess,
  type DevicePermissionsSnapshot,
} from '../utils/notifications';
import { ErrorBoundary } from './ErrorBoundary';

interface EngineeringLabViewProps {
  store: TimeTravelStoreState;
  onUndo: () => void;
  onRedo: () => void;
  onClearLog: () => void;
  onDispatchNotification: (title: string, body: string, kind: AppNotification['kind']) => void;
  onRecordError: (entry: RuntimeErrorEntry) => void;
  onClearErrors: () => void;
}

type LabSection = 'state' | 'permissions' | 'profiler' | 'build';

function CrashableSandboxWidget({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error('Simulated render exception in CheckoutSummaryWidget (null price formatter)');
  }
  return (
    <div className="rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] p-4 text-sm text-[#141715]">
      <p className="font-medium">Isolated Widget Healthy</p>
      <p className="mt-1 text-xs text-[#555D57]">
        Wrapped in a dedicated React ErrorBoundary. Trigger a crash below to verify containment and
        state-preserving recovery.
      </p>
    </div>
  );
}

export function EngineeringLabView({
  store,
  onUndo,
  onRedo,
  onClearLog,
  onDispatchNotification,
  onRecordError,
  onClearErrors,
}: EngineeringLabViewProps) {
  const [activeSection, setActiveSection] = useState<LabSection>('state');

  // Permissions & Notification test state
  const [permissions, setPermissions] = useState<DevicePermissionsSnapshot>({
    notifications: 'prompt',
    geolocation: 'prompt',
    camera: 'prompt',
  });
  const [notifTitle, setNotifTitle] = useState('Order #RC-408 Ready');
  const [notifBody, setNotifBody] = useState('Fresh cardamom knots waiting at Window B.');

  // Frame profiler state
  const [profiling, setProfiling] = useState(false);
  const [frameReport, setFrameReport] = useState<FrameBudgetReport | null>(null);
  const [navTimingMs, setNavTimingMs] = useState<{ domReady: number; loadComplete: number } | null>(
    null
  );

  // Error boundary sandbox trigger
  const [triggerCrash, setTriggerCrash] = useState(false);

  // Build configuration studio state
  const [buildOptions, setBuildOptions] = useState<BuildConfigOptions>({
    target: 'mobile-pwa',
    sourcemap: 'hidden',
    chunkStrategy: 'route-lazy',
    minifier: 'esbuild',
    targetInlineLimitKb: 4,
    enableServiceWorker: true,
    stripConsole: true,
  });
  const [copiedTarget, setCopiedTarget] = useState<'vite' | 'manifest' | null>(null);

  useEffect(() => {
    void queryDevicePermissions().then(setPermissions);

    if (typeof performance !== 'undefined') {
      const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      if (entries.length > 0) {
        const nav = entries[0];
        setNavTimingMs({
          domReady: Math.max(1, Math.round(nav.domInteractive)),
          loadComplete: Math.max(1, Math.round(nav.loadEventEnd || nav.domComplete)),
        });
      }
    }
  }, []);

  async function handleRefreshPermissions() {
    const snap = await queryDevicePermissions();
    setPermissions(snap);
  }

  async function handleRequestNotifications() {
    const status = await requestNotificationAccess();
    setPermissions((prev) => ({ ...prev, notifications: status }));
    onDispatchNotification(
      'Notification Permission Updated',
      `Browser permission status is now "${status}".`,
      'permission'
    );
  }

  function handleSendTestNotification(e: React.FormEvent) {
    e.preventDefault();
    if (!notifTitle.trim() || !notifBody.trim()) return;
    onDispatchNotification(notifTitle.trim(), notifBody.trim(), 'system');
  }

  function runFrameBurst() {
    if (profiling) return;
    setProfiling(true);

    const samples: number[] = [];
    let lastTs = performance.now();
    const startTs = lastTs;

    const step = (now: number) => {
      const delta = now - lastTs;
      lastTs = now;
      if (delta > 0 && delta < 500) {
        samples.push(delta);
      }
      if (now - startTs < 1200) {
        requestAnimationFrame(step);
      } else {
        setFrameReport(evaluateFrameMetrics(samples));
        setProfiling(false);
      }
    };

    requestAnimationFrame(step);
  }

  function triggerUnhandledPromiseError() {
    void Promise.reject(
      new Error('Simulated network timeout on /api/kitchen-queue (504 Gateway Timeout)')
    );
  }

  const buildProfile = generateBuildProfile(buildOptions);

  async function copySnippet(text: string, which: 'vite' | 'manifest') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(which);
      setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  }

  const perfMemory =
    typeof performance !== 'undefined' &&
    'memory' in performance &&
    (performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } })
      .memory;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="border-b border-[#E4E7E4] pb-6">
        <p className="text-xs font-medium text-[#555D57]">
          Mobile Architecture &amp; Diagnostics
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#141715]">
          Engineering Lab
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#555D57]">
          Inspect the time-travel reducer store, test real device permissions and notifications,
          profile animation frame budgets, verify error boundary containment, and configure builds.
        </p>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Engineering Lab sections"
        className="mt-6 flex items-center gap-2 overflow-x-auto pb-2"
      >
        {(
          [
            { id: 'state', label: 'State Store', Icon: Layers },
            { id: 'permissions', label: 'Permissions & Push', Icon: ShieldCheck },
            { id: 'profiler', label: 'Profiler & Errors', Icon: Activity },
            { id: 'build', label: 'Build Config', Icon: Sliders },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSection(id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#141715] text-white'
                  : 'border border-[#E4E7E4] bg-white text-[#555D57] hover:text-[#141715]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. STATE ARCHITECTURE */}
      {activeSection === 'state' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-xl font-semibold text-[#141715]">
              Time-Travel Controls
            </h2>
            <p className="mt-1 text-xs text-[#555D57]">
              Every store mutation pushes an immutable snapshot onto the history stack.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl bg-[#EFF2EF] p-4 text-center">
              <div>
                <p className="text-[11px] text-[#555D57]">Past Frames</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#141715] tabular-nums">
                  {store.past.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#555D57]">Future Frames</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#141715] tabular-nums">
                  {store.future.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#555D57]">Actions Logged</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#1B4D3E] tabular-nums">
                  {store.actionLog.length}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onUndo}
                disabled={store.past.length === 0}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#143B2F] disabled:opacity-40"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
                <span>Undo Frame</span>
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={store.future.length === 0}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#E4E7E4] bg-white px-4 py-2 text-sm font-medium text-[#141715] hover:bg-[#EFF2EF] disabled:opacity-40"
              >
                <Redo2 className="h-4 w-4" aria-hidden="true" />
                <span>Redo Frame</span>
              </button>
            </div>

            <div className="mt-6 border-t border-[#E4E7E4] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#555D57]">
                Live State Slice Summary
              </p>
              <pre className="mt-2 max-h-60 overflow-auto rounded-xl bg-[#141715] p-3.5 font-mono text-[11px] leading-relaxed text-[#E4E7E4]">
                {JSON.stringify(
                  {
                    activeTab: store.present.activeTab,
                    selectedStoreId: store.present.selectedStoreId,
                    fulfillment: store.present.fulfillment,
                    cartCount: store.present.cart.length,
                    promoCode: store.present.promoCode,
                    ordersCount: store.present.orders.length,
                    galleryCount: store.present.gallery.length,
                    coordinates: store.present.coordinates,
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#141715]">
                Dispatched Action Timeline
              </h2>
              <button
                type="button"
                onClick={onClearLog}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4E7E4] px-3 py-1.5 text-xs font-medium text-[#555D57] hover:text-[#141715]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Log</span>
              </button>
            </div>

            <ul className="mt-4 max-h-[420px] divide-y divide-[#EFF2EF] overflow-y-auto">
              {store.actionLog.map((entry) => (
                <li key={entry.seq} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-[#1B4D3E]">{entry.type}</p>
                    <p className="mt-0.5 text-sm text-[#141715]">{entry.summary}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#555D57] tabular-nums">
                    #{entry.seq}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* 2. PERMISSIONS & NOTIFICATIONS */}
      {activeSection === 'permissions' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#141715]">
                Browser Permissions Matrix
              </h2>
              <button
                type="button"
                onClick={() => void handleRefreshPermissions()}
                className="min-h-[40px] rounded-xl border border-[#E4E7E4] px-3 py-1.5 text-xs font-medium text-[#141715] hover:bg-[#EFF2EF]"
              >
                Re-query APIs
              </button>
            </div>

            <dl className="mt-4 divide-y divide-[#EFF2EF]">
              {(
                [
                  {
                    name: 'Web Notifications',
                    api: 'window.Notification',
                    status: permissions.notifications,
                  },
                  {
                    name: 'Geolocation',
                    api: 'navigator.geolocation',
                    status: permissions.geolocation,
                  },
                  {
                    name: 'Camera Stream',
                    api: 'navigator.mediaDevices.getUserMedia',
                    status: permissions.camera,
                  },
                ] as const
              ).map((perm) => (
                <div key={perm.name} className="flex items-center justify-between py-4">
                  <div>
                    <dt className="text-sm font-semibold text-[#141715]">{perm.name}</dt>
                    <dd className="font-mono text-xs text-[#555D57]">{perm.api}</dd>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold capitalize ${
                      perm.status === 'granted'
                        ? 'text-[#1B4D3E]'
                        : perm.status === 'denied'
                          ? 'text-[#A62626]'
                          : 'text-[#9A5B13]'
                    }`}
                  >
                    {perm.status}
                  </span>
                </div>
              ))}
            </dl>

            <button
              type="button"
              onClick={() => void handleRequestNotifications()}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143B2F]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span>Request Notification Permission</span>
            </button>
          </section>

          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-6">
            <h2 className="font-display text-xl font-semibold text-[#141715]">
              Notification Dispatch Tester
            </h2>
            <p className="mt-1 text-xs text-[#555D57]">
              Dispatches to both the native OS Web Notification API (when granted) and the in-app
              notification queue.
            </p>

            <form onSubmit={handleSendTestNotification} className="mt-4 space-y-4">
              <div>
                <label htmlFor="notif-title" className="block text-xs font-medium text-[#555D57]">
                  Notification Title
                </label>
                <input
                  id="notif-title"
                  type="text"
                  required
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3.5 text-sm text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="notif-body" className="block text-xs font-medium text-[#555D57]">
                  Message Payload
                </label>
                <textarea
                  id="notif-body"
                  rows={3}
                  required
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] p-3.5 text-sm text-[#141715] focus:border-[#1B4D3E] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#141715] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1B4D3E]"
              >
                Dispatch Test Notification
              </button>
            </form>
          </section>
        </div>
      )}

      {/* 3. PROFILER & ERROR CATCHING */}
      {activeSection === 'profiler' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#141715]">
                Device Performance Profiler
              </h2>
              <Activity className="h-5 w-5 text-[#1B4D3E]" aria-hidden="true" />
            </div>

            <p className="mt-1 text-xs text-[#555D57]">
              Measures actual <code className="font-mono">requestAnimationFrame</code> frame times
              over a 1.2-second burst alongside browser navigation timing.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#EFF2EF] p-3.5">
                <p className="text-[11px] text-[#555D57]">DOM Interactive</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#141715] tabular-nums">
                  {navTimingMs ? `${navTimingMs.domReady} ms` : '—'}
                </p>
              </div>
              <div className="rounded-2xl bg-[#EFF2EF] p-3.5">
                <p className="text-[11px] text-[#555D57]">JS Heap Used</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#141715] tabular-nums">
                  {perfMemory
                    ? `${Math.round(perfMemory.usedJSHeapSize / (1024 * 1024))} MB`
                    : 'Not exposed'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={runFrameBurst}
              disabled={profiling}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143B2F] disabled:opacity-60"
            >
              {profiling ? 'Sampling Animation Frames...' : 'Measure Frame Budget (1.2s Burst)'}
            </button>

            {frameReport && (
              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E4E7E4] pt-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-[#555D57]">Measured FPS</dt>
                  <dd className="mt-0.5 font-mono text-base font-semibold text-[#141715] tabular-nums">
                    {frameReport.fps} fps
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555D57]">Avg / p95 Frame</dt>
                  <dd className="mt-0.5 font-mono text-base font-semibold text-[#141715] tabular-nums">
                    {frameReport.avgFrameMs} / {frameReport.p95FrameMs} ms
                  </dd>
                </div>
                <div>
                  <dt className="text-[#555D57]">Status ({frameReport.sampleCount} frames)</dt>
                  <dd
                    className={`mt-0.5 font-semibold ${
                      frameReport.rating === 'Smooth'
                        ? 'text-[#1B4D3E]'
                        : frameReport.rating === 'Moderate'
                          ? 'text-[#9A5B13]'
                          : 'text-[#A62626]'
                    }`}
                  >
                    {frameReport.rating} ({frameReport.droppedFrames} dropped)
                  </dd>
                </div>
              </dl>
            )}
          </section>

          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#141715]">
                Error Boundary &amp; Catch Sandbox
              </h2>
              <AlertTriangle className="h-5 w-5 text-[#9A5B13]" aria-hidden="true" />
            </div>

            <div className="mt-4">
              <ErrorBoundary
                fallbackTitle="Checkout Summary Widget Crashed"
                onErrorCaptured={(err, stack) => {
                  onRecordError({
                    id: `err-${Date.now()}`,
                    source: 'react-boundary',
                    message: err.message,
                    detail: stack.slice(0, 240),
                    timestamp: new Date().toISOString(),
                  });
                }}
                onReset={() => setTriggerCrash(false)}
              >
                <CrashableSandboxWidget shouldCrash={triggerCrash} />
              </ErrorBoundary>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTriggerCrash(true)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#A62626]/40 bg-white px-4 py-2 text-xs font-medium text-[#A62626] hover:bg-[#A62626]/5"
              >
                Trigger Render Crash
              </button>
              <button
                type="button"
                onClick={triggerUnhandledPromiseError}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-4 py-2 text-xs font-medium text-[#141715] hover:bg-[#EFF2EF]"
              >
                Trigger Async Rejection
              </button>
            </div>

            <div className="mt-5 border-t border-[#E4E7E4] pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#555D57]">
                  Captured Error Log ({store.present.runtimeErrors.length})
                </p>
                {store.present.runtimeErrors.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearErrors}
                    className="text-xs text-[#555D57] hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              {store.present.runtimeErrors.length === 0 ? (
                <p className="mt-2 text-xs text-[#555D57]">No runtime exceptions captured yet.</p>
              ) : (
                <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto">
                  {store.present.runtimeErrors.map((err) => (
                    <li
                      key={err.id}
                      className="rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] p-2.5 text-xs"
                    >
                      <p className="font-mono font-semibold text-[#A62626]">{err.source}</p>
                      <p className="mt-0.5 text-[#141715]">{err.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {/* 4. BUILD CONFIGURATIONS */}
      {activeSection === 'build' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-xl font-semibold text-[#141715]">
              Build Target Matrix
            </h2>
            <p className="mt-1 text-xs text-[#555D57]">
              Configure bundler splitting, source maps, minification, and mobile PWA settings.
            </p>

            <div className="mt-5 space-y-4 text-sm">
              <div>
                <label htmlFor="cfg-target" className="block text-xs font-medium text-[#555D57]">
                  Deployment Target
                </label>
                <select
                  id="cfg-target"
                  value={buildOptions.target}
                  onChange={(e) =>
                    setBuildOptions((prev) => ({
                      ...prev,
                      target: e.target.value as BuildConfigOptions['target'],
                    }))
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715]"
                >
                  <option value="mobile-pwa">Mobile PWA (Standalone)</option>
                  <option value="production">Web Production</option>
                  <option value="staging">QA Staging</option>
                </select>
              </div>

              <div>
                <label htmlFor="cfg-chunks" className="block text-xs font-medium text-[#555D57]">
                  Rollup Chunk Strategy
                </label>
                <select
                  id="cfg-chunks"
                  value={buildOptions.chunkStrategy}
                  onChange={(e) =>
                    setBuildOptions((prev) => ({
                      ...prev,
                      chunkStrategy: e.target.value as BuildConfigOptions['chunkStrategy'],
                    }))
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715]"
                >
                  <option value="route-lazy">Route Lazy + Vendor Split</option>
                  <option value="vendor-split">Vendor Split Only</option>
                  <option value="single-bundle">Single Bundle</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cfg-sourcemap" className="block text-xs font-medium text-[#555D57]">
                    Source Maps
                  </label>
                  <select
                    id="cfg-sourcemap"
                    value={buildOptions.sourcemap}
                    onChange={(e) =>
                      setBuildOptions((prev) => ({
                        ...prev,
                        sourcemap: e.target.value as BuildConfigOptions['sourcemap'],
                      }))
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715]"
                  >
                    <option value="hidden">Hidden</option>
                    <option value="none">None</option>
                    <option value="inline">Inline</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cfg-minifier" className="block text-xs font-medium text-[#555D57]">
                    Minifier
                  </label>
                  <select
                    id="cfg-minifier"
                    value={buildOptions.minifier}
                    onChange={(e) =>
                      setBuildOptions((prev) => ({
                        ...prev,
                        minifier: e.target.value as BuildConfigOptions['minifier'],
                      }))
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3 text-sm text-[#141715]"
                  >
                    <option value="esbuild">esbuild (fast)</option>
                    <option value="terser">terser (compact)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={buildOptions.enableServiceWorker}
                    onChange={(e) =>
                      setBuildOptions((prev) => ({
                        ...prev,
                        enableServiceWorker: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#1B4D3E]"
                  />
                  <span className="text-sm text-[#141715]">Enable Offline Service Worker</span>
                </label>

                <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={buildOptions.stripConsole}
                    onChange={(e) =>
                      setBuildOptions((prev) => ({
                        ...prev,
                        stripConsole: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#1B4D3E]"
                  />
                  <span className="text-sm text-[#141715]">Strip console/debugger statements</span>
                </label>
              </div>
            </div>

            {buildProfile.warnings.length > 0 && (
              <ul className="mt-5 space-y-2 rounded-2xl border border-[#9A5B13]/30 bg-[#9A5B13]/5 p-4 text-xs text-[#9A5B13]">
                {buildProfile.warnings.map((w) => (
                  <li key={w}>• {w}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-5 lg:col-span-7">
            <div className="grid grid-cols-3 gap-4 rounded-3xl border border-[#E4E7E4] bg-white p-5">
              <div>
                <p className="text-xs text-[#555D57]">Est. Initial JS</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#141715] tabular-nums">
                  {buildProfile.estimatedInitialJsKb} KB
                </p>
              </div>
              <div>
                <p className="text-xs text-[#555D57]">Output Chunks</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#141715] tabular-nums">
                  {buildProfile.estimatedChunkCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#555D57]">Cacheability</p>
                <p className="mt-1 text-xl font-semibold text-[#1B4D3E]">
                  {buildProfile.cacheabilityScore}
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-[#E4E7E4] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold text-[#141715]">vite.config.ts</h3>
                <button
                  type="button"
                  onClick={() => void copySnippet(buildProfile.viteConfigSnippet, 'vite')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4E7E4] px-3 text-xs font-medium text-[#141715] hover:bg-[#EFF2EF]"
                >
                  {copiedTarget === 'vite' ? (
                    <Check className="h-3.5 w-3.5 text-[#1B4D3E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedTarget === 'vite' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="mt-3 max-h-60 overflow-auto rounded-xl bg-[#141715] p-4 font-mono text-xs leading-relaxed text-[#E4E7E4]">
                {buildProfile.viteConfigSnippet}
              </pre>
            </div>

            <div className="rounded-3xl border border-[#E4E7E4] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold text-[#141715]">manifest.json</h3>
                <button
                  type="button"
                  onClick={() => void copySnippet(buildProfile.mobileManifestJson, 'manifest')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E4E7E4] px-3 text-xs font-medium text-[#141715] hover:bg-[#EFF2EF]"
                >
                  {copiedTarget === 'manifest' ? (
                    <Check className="h-3.5 w-3.5 text-[#1B4D3E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedTarget === 'manifest' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="mt-3 max-h-48 overflow-auto rounded-xl bg-[#141715] p-4 font-mono text-xs leading-relaxed text-[#E4E7E4]">
                {buildProfile.mobileManifestJson}
              </pre>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
