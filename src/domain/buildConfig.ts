export type BuildTarget = 'production' | 'staging' | 'mobile-pwa';
export type SourceMapMode = 'none' | 'hidden' | 'inline';
export type ChunkStrategy = 'vendor-split' | 'route-lazy' | 'single-bundle';
export type MinifierTool = 'esbuild' | 'terser';

export interface BuildConfigOptions {
  target: BuildTarget;
  sourcemap: SourceMapMode;
  chunkStrategy: ChunkStrategy;
  minifier: MinifierTool;
  targetInlineLimitKb: number;
  enableServiceWorker: boolean;
  stripConsole: boolean;
}

export interface BuildProfileSummary {
  estimatedInitialJsKb: number;
  estimatedChunkCount: number;
  cacheabilityScore: 'High' | 'Balanced' | 'Low';
  warnings: string[];
  viteConfigSnippet: string;
  mobileManifestJson: string;
}

export function generateBuildProfile(options: BuildConfigOptions): BuildProfileSummary {
  const warnings: string[] = [];

  let baseJs = 148;
  if (options.minifier === 'terser') baseJs -= 12;
  if (options.stripConsole) baseJs -= 4;

  let estimatedInitialJsKb = baseJs;
  let estimatedChunkCount = 1;
  let cacheabilityScore: 'High' | 'Balanced' | 'Low' = 'Low';

  if (options.chunkStrategy === 'vendor-split') {
    estimatedInitialJsKb = Math.round(baseJs * 0.58);
    estimatedChunkCount = 4;
    cacheabilityScore = 'Balanced';
  } else if (options.chunkStrategy === 'route-lazy') {
    estimatedInitialJsKb = Math.round(baseJs * 0.42);
    estimatedChunkCount = 7;
    cacheabilityScore = 'High';
  }

  if (options.target === 'production' && options.sourcemap === 'inline') {
    warnings.push('Inline source maps inflate production bundle size and expose source code publicly.');
    estimatedInitialJsKb += 180;
  }

  if (options.target === 'mobile-pwa' && !options.enableServiceWorker) {
    warnings.push('Mobile PWA target normally requires an active Service Worker for offline shell caching.');
  }

  if (options.chunkStrategy === 'single-bundle' && options.target === 'mobile-pwa') {
    warnings.push('Single-bundle output increases mobile parse/eval time on mid-tier CPUs.');
  }

  if (options.targetInlineLimitKb > 16) {
    warnings.push('Assets inline limit above 16 KB bloats initial JS/CSS payload.');
  }

  const manualChunksBlock =
    options.chunkStrategy === 'single-bundle'
      ? ''
      : `        manualChunks: {
          react: ['react', 'react-dom'],
          icons: ['lucide-react'],${
            options.chunkStrategy === 'route-lazy'
              ? "\n          diagnostics: ['./src/components/EngineeringLabView.tsx'],"
              : ''
          }
        },`;

  const viteConfigSnippet = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  mode: '${options.target === 'staging' ? 'staging' : 'production'}',
  build: {
    target: '${options.target === 'mobile-pwa' ? 'es2020' : 'es2022'}',
    minify: '${options.minifier}',
    sourcemap: ${options.sourcemap === 'none' ? 'false' : `'${options.sourcemap}'`},
    assetsInlineLimit: ${options.targetInlineLimitKb * 1024},
    esbuild: {
      drop: ${options.stripConsole ? "['console', 'debugger']" : '[]'},
    },
    rollupOptions: {
      output: {
${manualChunksBlock || '        // Single-bundle output'}
      },
    },
  },
});`;

  const mobileManifestJson = JSON.stringify(
    {
      name: 'Roast & Crumb',
      short_name: 'RoastCrumb',
      display: options.target === 'mobile-pwa' ? 'standalone' : 'browser',
      orientation: 'portrait',
      theme_color: '#1B4D3E',
      background_color: '#F7F8F7',
      offline_worker: options.enableServiceWorker,
      permissions: ['geolocation', 'camera', 'notifications'],
    },
    null,
    2
  );

  return {
    estimatedInitialJsKb,
    estimatedChunkCount,
    cacheabilityScore,
    warnings,
    viteConfigSnippet,
    mobileManifestJson,
  };
}

export interface FrameBudgetReport {
  sampleCount: number;
  avgFrameMs: number;
  p95FrameMs: number;
  fps: number;
  droppedFrames: number;
  rating: 'Smooth' | 'Moderate' | 'Jank Detected';
}

export function evaluateFrameMetrics(samplesMs: number[]): FrameBudgetReport {
  if (samplesMs.length === 0) {
    return {
      sampleCount: 0,
      avgFrameMs: 0,
      p95FrameMs: 0,
      fps: 0,
      droppedFrames: 0,
      rating: 'Smooth',
    };
  }

  const valid = samplesMs.filter((n) => Number.isFinite(n) && n > 0);
  if (valid.length === 0) {
    return {
      sampleCount: 0,
      avgFrameMs: 0,
      p95FrameMs: 0,
      fps: 0,
      droppedFrames: 0,
      rating: 'Smooth',
    };
  }

  const sum = valid.reduce((acc, v) => acc + v, 0);
  const avgFrameMs = Number((sum / valid.length).toFixed(2));
  const sorted = [...valid].sort((a, b) => a - b);
  const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  const p95FrameMs = Number(sorted[p95Idx].toFixed(2));
  const fps = Math.min(120, Math.round(1000 / avgFrameMs));
  const droppedFrames = valid.filter((ms) => ms > 20).length;

  let rating: FrameBudgetReport['rating'] = 'Smooth';
  if (p95FrameMs > 33 || droppedFrames / valid.length > 0.2) {
    rating = 'Jank Detected';
  } else if (p95FrameMs > 20 || droppedFrames > 0) {
    rating = 'Moderate';
  }

  return {
    sampleCount: valid.length,
    avgFrameMs,
    p95FrameMs,
    fps,
    droppedFrames,
    rating,
  };
}
