import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialStoreState,
  selectCartDiscount,
  selectCartItemCount,
  selectCartSubtotal,
  selectCartTax,
  selectCartTotal,
  selectFilteredMenu,
  timeTravelReducer,
} from './store';
import { STORE_LOCATIONS } from './data';
import {
  estimateTravelMinutes,
  formatCoordinates,
  haversineDistanceKm,
  rankStoresByDistance,
} from './geo';
import { evaluateFrameMetrics, generateBuildProfile } from './buildConfig';

test('cart addition, promo discount, tax calculation, and checkout transition', () => {
  let state = createInitialStoreState();

  state = timeTravelReducer(state, {
    type: 'ADD_TO_CART',
    item: {
      menuItemId: 'swedish-cardamom-knot',
      name: 'Swedish Cardamom Brioche Knot',
      variantLabel: 'Warmed in Oven',
      addonLabels: [],
      notes: '',
      unitPrice: 5.5,
      quantity: 2,
    },
  });

  assert.equal(selectCartItemCount(state.present), 2);
  assert.equal(selectCartSubtotal(state.present), 11.0);

  state = timeTravelReducer(state, { type: 'APPLY_PROMO', code: 'morning15' });
  assert.equal(state.present.promoCode, 'MORNING15');
  assert.equal(selectCartDiscount(state.present), 1.65);
  assert.equal(selectCartTax(state.present), 0.79);
  assert.equal(selectCartTotal(state.present), 10.14);

  state = timeTravelReducer(state, {
    type: 'PLACE_ORDER',
    customerName: 'Alex Rivera',
    customerPhone: '4155550101',
    timestamp: '2026-12-01T10:00:00.000Z',
  });

  assert.equal(state.present.cart.length, 0);
  assert.equal(state.present.activeTab, 'orders');
  assert.equal(state.present.orders[0].customerName, 'Alex Rivera');
  assert.equal(state.present.orders[0].stage, 'confirmed');
  assert.equal(state.present.notifications[0].kind, 'order');
});

test('time-travel undo and redo preserve immutable state snapshots', () => {
  let state = createInitialStoreState();
  state = timeTravelReducer(state, { type: 'SET_CATEGORY', category: 'pastry' });
  assert.equal(state.present.selectedCategory, 'pastry');
  assert.equal(selectFilteredMenu(state.present).length, 1);

  state = timeTravelReducer(state, { type: 'UNDO_STATE' });
  assert.equal(state.present.selectedCategory, 'all');
  assert.equal(state.future.length, 1);

  state = timeTravelReducer(state, { type: 'REDO_STATE' });
  assert.equal(state.present.selectedCategory, 'pastry');
});

test('haversine distance and store ranking accurately sort nearest cafe', () => {
  const missionCoords = { lat: 37.7596, lng: -122.4269 };
  const ranked = rankStoresByDistance(STORE_LOCATIONS, missionCoords);

  assert.equal(ranked[0].store.id, 'store-mission');
  assert.ok(ranked[0].distanceKm < 1.0);
  assert.ok(ranked[0].distanceKm < ranked[1].distanceKm);
  assert.equal(
    haversineDistanceKm(37.7596, -122.4269, 37.7596, -122.4269),
    0
  );
  assert.equal(formatCoordinates(37.7955, -122.3937), '37.7955° N, 122.3937° W');
  assert.ok(estimateTravelMinutes(2.4, 'walk') >= 25);
});

test('frame metrics evaluator classifies smooth vs janky frame bursts', () => {
  const smooth = evaluateFrameMetrics([16.5, 16.6, 16.7, 16.4, 16.8]);
  assert.equal(smooth.rating, 'Smooth');
  assert.equal(smooth.droppedFrames, 0);
  assert.ok(smooth.fps >= 58);

  const janky = evaluateFrameMetrics([16.5, 42.1, 38.0, 16.7, 45.2]);
  assert.equal(janky.rating, 'Jank Detected');
  assert.equal(janky.droppedFrames, 3);
});

test('build profile generator warns on unsafe production configs', () => {
  const unsafe = generateBuildProfile({
    target: 'production',
    sourcemap: 'inline',
    chunkStrategy: 'single-bundle',
    minifier: 'esbuild',
    targetInlineLimitKb: 24,
    enableServiceWorker: false,
    stripConsole: false,
  });

  assert.equal(unsafe.warnings.length, 2);
  assert.ok(unsafe.viteConfigSnippet.includes("sourcemap: 'inline'"));

  const cleanPwa = generateBuildProfile({
    target: 'mobile-pwa',
    sourcemap: 'hidden',
    chunkStrategy: 'route-lazy',
    minifier: 'terser',
    targetInlineLimitKb: 4,
    enableServiceWorker: true,
    stripConsole: true,
  });

  assert.equal(cleanPwa.warnings.length, 0);
  assert.equal(cleanPwa.cacheabilityScore, 'High');
  assert.ok(cleanPwa.mobileManifestJson.includes('"display": "standalone"'));
});
