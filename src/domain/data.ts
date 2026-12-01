import type { MenuItem, OrderRecord, StoreLocation } from './types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_bakery_counter_1796118015609.jpg';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'iced-oat-matcha',
    name: 'Ceremonial Iced Oat Matcha',
    category: 'coffee',
    categoryLabel: 'Coffee & Matcha',
    description:
      'First-harvest Uji matcha hand-whisked to order over creamy oat milk and hand-cracked ice.',
    basePrice: 6.75,
    prepMinutes: 4,
    calories: 140,
    imageUrl: '/src/assets/images/product_iced_matcha_1796118016145.jpg',
    highlight: 'Single Origin Uji',
    variants: [
      { id: '12oz', label: '12 oz Regular', priceDelta: 0 },
      { id: '16oz', label: '16 oz Large', priceDelta: 1.0 },
    ],
    addons: [
      { id: 'extra-whisk', label: 'Double Matcha Shot', price: 1.75 },
      { id: 'vanilla-bean', label: 'Madagascar Vanilla Syrup', price: 0.75 },
    ],
  },
  {
    id: 'blood-orange-espresso-tonic',
    name: 'Blood Orange Espresso Tonic',
    category: 'coffee',
    categoryLabel: 'Coffee & Matcha',
    description:
      'Double shot of washed Ethiopian espresso layered over botanical tonic, blood orange, and rosemary.',
    basePrice: 6.5,
    prepMinutes: 3,
    calories: 85,
    imageUrl: '/src/assets/images/product_espresso_tonic_1796118015718.jpg',
    highlight: 'Seasonal Pour',
    variants: [
      { id: 'single', label: '10 oz Classic', priceDelta: 0 },
      { id: 'double', label: '14 oz Tall', priceDelta: 1.25 },
    ],
    addons: [
      { id: 'extra-shot', label: 'Extra Espresso Shot', price: 1.5 },
      { id: 'yuzu-twist', label: 'Yuzu Peel Infusion', price: 0.6 },
    ],
  },
  {
    id: 'swedish-cardamom-knot',
    name: 'Swedish Cardamom Brioche Knot',
    category: 'pastry',
    categoryLabel: 'Viennoiserie',
    description:
      'Naturally leavened brioche braided with freshly ground green cardamom, cultured butter, and pearl sugar.',
    basePrice: 5.5,
    prepMinutes: 2,
    calories: 360,
    imageUrl: '/src/assets/images/product_cardamom_knot_1796118016042.jpg',
    highlight: 'Baked at 06:30',
    variants: [
      { id: 'warm', label: 'Warmed in Oven', priceDelta: 0 },
      { id: 'room', label: 'Room Temperature', priceDelta: 0 },
    ],
    addons: [
      { id: 'cultured-butter', label: 'Side Whipped Cultured Butter', price: 1.0 },
      { id: 'espresso-glaze', label: 'Espresso Mascarpone Dip', price: 1.5 },
    ],
  },
  {
    id: 'fig-ricotta-tartine',
    name: 'Roasted Fig & Ricotta Tartine',
    category: 'kitchen',
    categoryLabel: 'Kitchen & Bowls',
    description:
      'Thick-cut country levain grilled in olive oil with house-whipped sheep ricotta, black mission figs, thyme, and flaky sea salt.',
    basePrice: 13.5,
    prepMinutes: 7,
    calories: 440,
    imageUrl: '/src/assets/images/product_sourdough_tartine_1796118017641.jpg',
    highlight: 'House Levain',
    variants: [
      { id: 'single-slice', label: 'Single Slice', priceDelta: 0 },
      { id: 'two-slices', label: 'Double Tartine Plate', priceDelta: 6.5 },
    ],
    addons: [
      { id: 'prosciutto', label: '18-Month Prosciutto', price: 3.5 },
      { id: 'pistachio', label: 'Toasted Bronte Pistachios', price: 1.5 },
    ],
  },
  {
    id: 'harvest-tahini-bowl',
    name: 'Charred Sweet Potato & Farro Bowl',
    category: 'kitchen',
    categoryLabel: 'Kitchen & Bowls',
    description:
      'Warm heirloom farro, spiced crispy chickpeas, Hass avocado, roasted sweet potato, and green herb tahini.',
    basePrice: 15.25,
    prepMinutes: 8,
    calories: 590,
    imageUrl: '/src/assets/images/product_grain_bowl_1796118016750.jpg',
    highlight: 'Plant Forward',
    variants: [
      { id: 'regular', label: 'Standard Bowl', priceDelta: 0 },
      { id: 'protein', label: 'Extra Farro & Chickpeas', priceDelta: 2.5 },
    ],
    addons: [
      { id: 'soft-egg', label: '6-Minute Jammy Egg', price: 2.25 },
      { id: 'extra-tahini', label: 'Extra Herb Tahini', price: 1.0 },
    ],
  },
  {
    id: 'single-origin-flight',
    name: 'Roaster Tasting Flight (Pour-Over + Espresso)',
    category: 'coffee',
    categoryLabel: 'Coffee & Matcha',
    description:
      'Side-by-side tasting of our current washed Kenya Nyeri pour-over and honey-processed Costa Rica espresso with tasting notes card.',
    basePrice: 11.0,
    prepMinutes: 6,
    calories: 15,
    highlight: 'Barista Guided',
    variants: [
      { id: 'hot', label: 'Served Hot', priceDelta: 0 },
      { id: 'flash-chilled', label: 'Japanese Flash-Chilled', priceDelta: 0.75 },
    ],
    addons: [
      { id: 'tasting-beans', label: '100g Sample Whole Bean Bag', price: 7.5 },
    ],
  },
];

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: 'store-ferry',
    name: 'Roast & Crumb Embarcadero',
    neighborhood: 'Ferry Building Promenade',
    address: '140 The Embarcadero, San Francisco, CA',
    hours: '06:30 – 17:00 Daily',
    lat: 37.7955,
    lng: -122.3937,
    pickupCounter: 'Window B · North Arcade',
    prepLoadMinutes: 5,
  },
  {
    id: 'store-mission',
    name: 'Roast & Crumb Mission Roastery',
    neighborhood: 'Valencia Corridor',
    address: '742 Valencia St, San Francisco, CA',
    hours: '07:00 – 18:00 Daily',
    lat: 37.7609,
    lng: -122.4216,
    pickupCounter: 'Roastery Shelf · Left of Bar',
    prepLoadMinutes: 8,
  },
  {
    id: 'store-northbeach',
    name: 'Roast & Crumb North Beach',
    neighborhood: 'Washington Square',
    address: '618 Columbus Ave, San Francisco, CA',
    hours: '07:00 – 16:30 Daily',
    lat: 37.8005,
    lng: -122.4104,
    pickupCounter: 'Express Counter · Door 2',
    prepLoadMinutes: 4,
  },
];

export const COORDINATE_PRESETS = [
  {
    id: 'preset-downtown',
    label: 'Downtown Ferry Pier',
    lat: 37.7942,
    lng: -122.3951,
  },
  {
    id: 'preset-mission',
    label: 'Mission Dolores Park',
    lat: 37.7596,
    lng: -122.4269,
  },
  {
    id: 'preset-northbeach',
    label: 'Coit Tower Overlook',
    lat: 37.8024,
    lng: -122.4058,
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'RC-408',
    createdAt: '2026-12-01T09:12:00.000Z',
    customerName: 'Sriram S.',
    customerPhone: '(415) 555-0194',
    fulfillment: 'pickup',
    storeId: 'store-ferry',
    storeName: 'Roast & Crumb Embarcadero',
    items: [
      {
        lineId: 'seed-line-1',
        menuItemId: 'iced-oat-matcha',
        name: 'Ceremonial Iced Oat Matcha',
        imageUrl: '/src/assets/images/product_iced_matcha_1796118016145.jpg',
        variantLabel: '16 oz Large',
        addonLabels: ['Double Matcha Shot'],
        notes: 'Light ice',
        unitPrice: 9.5,
        quantity: 1,
      },
      {
        lineId: 'seed-line-2',
        menuItemId: 'swedish-cardamom-knot',
        name: 'Swedish Cardamom Brioche Knot',
        imageUrl: '/src/assets/images/product_cardamom_knot_1796118016042.jpg',
        variantLabel: 'Warmed in Oven',
        addonLabels: [],
        notes: '',
        unitPrice: 5.5,
        quantity: 2,
      },
    ],
    subtotal: 20.5,
    discount: 0,
    tax: 1.74,
    total: 22.24,
    stage: 'preparing',
    attachedPhotoIds: [],
  },
];
