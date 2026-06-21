export const MERU_AREAS = [
  { id: 'meru-town', label: 'Meru Town', lat: 0.0472, lng: 37.6494 },
  { id: 'nkubu', label: 'Nkubu', lat: -0.1012, lng: 37.6154 },
  { id: 'makutano', label: 'Makutano', lat: 0.027, lng: 37.644 },
  { id: 'kaaga', label: 'Kaaga', lat: 0.055, lng: 37.66 },
  { id: 'kinoru', label: 'Kinoru', lat: 0.035, lng: 37.635 },
  { id: 'gakoromone', label: 'Gakoromone', lat: 0.028, lng: 37.628 },
  { id: 'kiirua', label: 'Kiirua', lat: 0.105, lng: 37.67 },
  { id: 'maua', label: 'Maua', lat: 0.235, lng: 37.942 },
  { id: 'timau', label: 'Timau', lat: 0.185, lng: 37.6 },
  { id: 'laare', label: 'Laare', lat: 0.15, lng: 37.72 },
  { id: 'mikinduri', label: 'Mikinduri', lat: 0.2, lng: 37.8 },
  { id: 'ntimaru', label: 'Ntimaru', lat: -0.153, lng: 37.824 },
  { id: 'kianjai', label: 'Kianjai', lat: 0.019, lng: 37.696 },
  { id: 'nkondi', label: 'Nkondi', lat: 0.071, lng: 37.712 },
];

export const PROPERTY_CATEGORIES = [
  {
    id: 'bedsitter',
    label: 'Bedsitter',
    icon: 'Bed',
    minPrice: 3000,
    maxPrice: 8000,
  },
  {
    id: 'single-room',
    label: 'Single Room',
    icon: 'Home',
    minPrice: 4000,
    maxPrice: 10000,
  },
  {
    id: 'one-bedroom',
    label: 'One Bedroom',
    icon: 'Home',
    minPrice: 8000,
    maxPrice: 15000,
  },
  {
    id: 'two-bedroom',
    label: 'Two Bedroom',
    icon: 'Home',
    minPrice: 12000,
    maxPrice: 25000,
  },
  {
    id: 'three-bedroom',
    label: 'Three Bedroom',
    icon: 'Home',
    minPrice: 20000,
    maxPrice: 40000,
  },
  {
    id: 'airbnb',
    label: 'Airbnb / Short Stay',
    icon: 'Star',
    minPrice: 1500,
    maxPrice: 5000,
  },
  {
    id: 'hostel',
    label: 'Hostel',
    icon: 'Building',
    minPrice: 2000,
    maxPrice: 6000,
  },
  {
    id: 'hotel-room',
    label: 'Hotel Room',
    icon: 'Hotel',
    minPrice: 2500,
    maxPrice: 8000,
  },
  {
    id: 'shop',
    label: 'Shop / Commercial',
    icon: 'ShoppingBag',
    minPrice: 10000,
    maxPrice: 100000,
  },
];

export const PRICE_RANGES = [
  { label: 'Under KES 3,000', min: 0, max: 3000 },
  { label: 'KES 3,000 – 6,000', min: 3000, max: 6000 },
  { label: 'KES 6,000 – 10,000', min: 6000, max: 10000 },
  { label: 'KES 10,000 – 20,000', min: 10000, max: 20000 },
  { label: 'KES 20,000 – 50,000', min: 20000, max: 50000 },
  { label: 'Above KES 50,000', min: 50000, max: null },
];

export const MERU_CENTER = { lat: 0.0472, lng: 37.6494 };
export const MERU_DEFAULT_ZOOM = 13;

// Helper function to format price
export const formatPrice = (price) => {
  return `KES ${price.toLocaleString()}`;
};

// Helper function to get category by ID
export const getCategoryById = (id) => {
  return PROPERTY_CATEGORIES.find((cat) => cat.id === id);
};

// Helper function to get area by ID
export const getAreaById = (id) => {
  return MERU_AREAS.find((area) => area.id === id);
};
