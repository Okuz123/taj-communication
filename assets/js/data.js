/* =====================================================================
   CATALOGUE DATA
   Prices, plans and stock are demo values — edit them freely.
   ===================================================================== */

/* ---------------- Operators & SIM plans ---------------- */
window.OPERATORS = [
  { id: "airtel", name: "Airtel", color: "#e1262f", logo: "airtel", plans: [
    { id: "airtel-349", type: "Prepaid", price: 349, validity: "28 days", data: "1.5 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Eligible unlimited 5G data", "Adobe Express Premium benefit shown on current listing"] },
    { id: "airtel-1199", type: "Prepaid", price: 1199, validity: "84 days", data: "2.5 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Amazon Prime Lite on selected offer", "Airtel Xstream Play OTT benefits — verify exact list"] }
  ]},
  { id: "jio", name: "Jio", color: "#0878c9", logo: "jio", plans: [
    { id: "jio-349", type: "Prepaid", price: 349, validity: "28 days", data: "2 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Unlimited 5G for eligible users", "Additional OTT benefits shown on Jio plan page"] },
    { id: "jio-899", type: "Prepaid", price: 899, validity: "90 days", data: "2 GB/day + 20 GB", calls: "Unlimited", sms: "100/day", perks: ["JioHotstar / Canva-related offer labels shown on current listing", "Check activation and account eligibility"] }
  ]},
  { id: "vi", name: "Vi", color: "#ef6c22", logo: "vi", plans: [
    { id: "vi-349", type: "Prepaid", price: 349, validity: "28 days", data: "1.5 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Vi Hero Unlimited: night data and weekend rollover", "Vi Movies & TV access; terms apply"] },
    { id: "vi-365", type: "Prepaid", price: 365, validity: "28 days", data: "2 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Night data and weekend rollover shown on Vi listing", "Vi Movies & TV access; terms apply"] }
  ]},
  { id: "bsnl", name: "BSNL", color: "#1768b2", logo: "bsnl", plans: [
    { id: "bsnl-219-jk", type: "Prepaid", price: 219, validity: "28 days", data: "2 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Jammu & Kashmir circle example", "Confirm latest validity and tariff with BSNL"] },
    { id: "bsnl-299-jk", type: "Prepaid", price: 299, validity: "30 days", data: "3 GB/day", calls: "Unlimited", sms: "100/day", perks: ["Jammu & Kashmir circle example", "Confirm latest validity and tariff with BSNL"] }
  ]}
];

window.OPERATORS = window.OPERATORS.filter((operator) => ["airtel", "jio"].includes(operator.id));

/* ---------------- Recharge quick packs ---------------- */
window.RECHARGE_PACKS = {
  airtel: [
    { price: 349, validity: "28 days", data: "1.5 GB/day", calls: "Unlimited", note: "See official page for 5G and app benefits" },
    { price: 1199, validity: "84 days", data: "2.5 GB/day", calls: "Unlimited", note: "Selected OTT benefits; verify eligibility" }
  ],
  jio: [
    { price: 349, validity: "28 days", data: "2 GB/day", calls: "Unlimited", note: "OTT benefits vary by plan" },
    { price: 899, validity: "90 days", data: "2 GB/day + 20 GB", calls: "Unlimited", note: "Entertainment benefits; verify exact inclusions" }
  ],
  vi: [
    { price: 349, validity: "28 days", data: "1.5 GB/day", calls: "Unlimited", note: "Hero Unlimited benefits, subject to eligibility" },
    { price: 365, validity: "28 days", data: "2 GB/day", calls: "Unlimited", note: "Night data and weekend rollover shown on official page" }
  ],
  bsnl: [
    { price: 219, validity: "28 days", data: "2 GB/day", calls: "Unlimited", note: "Jammu & Kashmir circle example; confirm with BSNL" },
    { price: 299, validity: "30 days", data: "3 GB/day", calls: "Unlimited", note: "Jammu & Kashmir circle example; confirm with BSNL" }
  ]
};

window.BILL_SERVICES = [];

/* ---------------- Smartphone model directory (curated; extend as new launches are verified) ---------------- */
window.PHONE_MODEL_DIRECTORY = {'Samsung': ['Galaxy S20', 'Galaxy S20+', 'Galaxy S20 Ultra', 'Galaxy S21', 'Galaxy S21+', 'Galaxy S21 Ultra', 'Galaxy S21 FE', 'Galaxy S22', 'Galaxy S22+', 'Galaxy S22 Ultra', 'Galaxy S23', 'Galaxy S23+', 'Galaxy S23 Ultra', 'Galaxy S23 FE', 'Galaxy S24', 'Galaxy S24+', 'Galaxy S24 Ultra', 'Galaxy S24 FE', 'Galaxy S25', 'Galaxy S25+', 'Galaxy S25 Ultra', 'Galaxy S25 Edge', 'Galaxy Z Flip3', 'Galaxy Z Flip4', 'Galaxy Z Flip5', 'Galaxy Z Flip6', 'Galaxy Z Fold3', 'Galaxy Z Fold4', 'Galaxy Z Fold5', 'Galaxy Z Fold6', 'Galaxy A04', 'Galaxy A05', 'Galaxy A05s', 'Galaxy A06', 'Galaxy A12', 'Galaxy A13', 'Galaxy A14 4G', 'Galaxy A14 5G', 'Galaxy A15', 'Galaxy A15 5G', 'Galaxy A16', 'Galaxy A16 5G', 'Galaxy A22', 'Galaxy A23', 'Galaxy A24', 'Galaxy A25 5G', 'Galaxy A26 5G', 'Galaxy A32', 'Galaxy A33 5G', 'Galaxy A34 5G', 'Galaxy A35 5G', 'Galaxy A36 5G', 'Galaxy A50', 'Galaxy A51', 'Galaxy A52', 'Galaxy A52s 5G', 'Galaxy A53 5G', 'Galaxy A54 5G', 'Galaxy A55 5G', 'Galaxy A56 5G', 'Galaxy A70', 'Galaxy A71', 'Galaxy A72', 'Galaxy A73 5G', 'Galaxy M11', 'Galaxy M12', 'Galaxy M13', 'Galaxy M14 5G', 'Galaxy M15 5G', 'Galaxy M21', 'Galaxy M31', 'Galaxy M32', 'Galaxy M33 5G', 'Galaxy M34 5G', 'Galaxy M35 5G', 'Galaxy M51', 'Galaxy M52 5G', 'Galaxy M53 5G', 'Galaxy M54 5G', 'Galaxy M55 5G', 'Galaxy F12', 'Galaxy F13', 'Galaxy F14 5G', 'Galaxy F15 5G', 'Galaxy F22', 'Galaxy F23 5G', 'Galaxy F34 5G', 'Galaxy F41', 'Galaxy F54 5G', 'Galaxy F55 5G', 'Galaxy F70 5G'], 'Redmi': ['Redmi 9', 'Redmi 9A', 'Redmi 9 Power', 'Redmi 10', 'Redmi 10A', 'Redmi 10 Power', 'Redmi 10 Prime', 'Redmi 11 Prime', 'Redmi 12 4G', 'Redmi 12 5G', 'Redmi 13C', 'Redmi 13C 5G', 'Redmi 13 5G', 'Redmi 14C', 'Redmi 15C', 'Redmi A1', 'Redmi A2', 'Redmi A3', 'Redmi A4 5G', 'Redmi Note 9', 'Redmi Note 9 Pro', 'Redmi Note 9 Pro Max', 'Redmi Note 10', 'Redmi Note 10 Pro', 'Redmi Note 10 Pro Max', 'Redmi Note 10S', 'Redmi Note 11', 'Redmi Note 11 Pro', 'Redmi Note 11 Pro+ 5G', 'Redmi Note 11T 5G', 'Redmi Note 12 4G', 'Redmi Note 12 5G', 'Redmi Note 12 Pro 5G', 'Redmi Note 12 Pro+ 5G', 'Redmi Note 12 Turbo', 'Redmi Note 13 4G', 'Redmi Note 13 5G', 'Redmi Note 13 Pro 4G', 'Redmi Note 13 Pro 5G', 'Redmi Note 13 Pro+ 5G', 'Redmi Note 14 4G', 'Redmi Note 14 5G', 'Redmi Note 14 Pro 5G', 'Redmi Note 14 Pro+ 5G', 'Redmi Note 15 5G', 'Redmi Note 15 Pro 5G', 'Redmi Note 15 Pro+ 5G', 'Redmi K20', 'Redmi K20 Pro', 'Redmi K30', 'Redmi K30 Pro', 'Redmi K40', 'Redmi K50i', 'Redmi K50 Gaming', 'Redmi K60', 'Redmi K70', 'Redmi K70 Pro', 'Redmi K80', 'Redmi K80 Pro'], 'OPPO': ['A3x', 'A3 5G', 'A5 5G', 'A5 Pro 5G', 'A6 Pro 5G', 'A12', 'A15', 'A16', 'A16k', 'A17', 'A17k', 'A18', 'A31', 'A32', 'A33', 'A38', 'A39', 'A53', 'A54', 'A55', 'A57', 'A58', 'A59 5G', 'A77', 'A74 5G', 'A76', 'A95', 'A78 5G', 'A79 5G', 'A94 5G', 'A96', 'A98 5G', 'F11', 'F15', 'F17 Pro', 'F19', 'F19 Pro', 'F21 Pro', 'F23 5G', 'F25 Pro 5G', 'F27 Pro+ 5G', 'F29 Pro 5G', 'F31 Pro 5G', 'K10', 'K10 5G', 'K10x', 'K11', 'K12x', 'K12 Plus', 'Reno4 Pro', 'Reno5 Pro 5G', 'Reno6 Pro 5G', 'Reno7 Pro 5G', 'Reno8 5G', 'Reno8 Pro 5G', 'Reno8T 5G', 'Reno9 Pro+', 'Reno10 5G', 'Reno10 Pro 5G', 'Reno10 Pro+ 5G', 'Reno11 5G', 'Reno11 Pro 5G', 'Reno12 5G', 'Reno12 Pro 5G', 'Reno13 5G', 'Reno13 Pro 5G', 'Reno14 5G', 'Reno14 Pro 5G', 'Find X5 Pro', 'Find X6 Pro', 'Find X7 Ultra', 'Find X8', 'Find X8 Pro', 'Find N2 Flip', 'Find N3 Flip', 'Find N3', 'Find N5'], 'vivo': ['V20', 'V20 Pro', 'V21 5G', 'V21e', 'V23 5G', 'V23 Pro', 'V25 5G', 'V25 Pro', 'V27', 'V27 Pro', 'V29 5G', 'V29 Pro', 'V30', 'V30 Pro', 'V30e', 'V40', 'V40 Pro', 'V40e', 'V50', 'V50e', 'V60', 'X50', 'X60', 'X60 Pro', 'X70 Pro', 'X80', 'X80 Pro', 'X90', 'X90 Pro', 'X100', 'X100 Pro', 'X100 Ultra', 'X200', 'X200 Pro', 'X200 FE', 'T1 5G', 'T1 Pro 5G', 'T2 5G', 'T2x 5G', 'T3 5G', 'T3 Lite 5G', 'T3x 5G', 'T3 Pro 5G', 'T4 5G', 'T4x 5G', 'T4 Pro 5G', 'Y01', 'Y02', 'Y02t', 'Y03', 'Y11', 'Y12', 'Y15', 'Y16', 'Y17', 'Y18', 'Y18e', 'Y19', 'Y20', 'Y21', 'Y22', 'Y27', 'Y28 5G', 'Y29 5G', 'Y30', 'Y35', 'Y36', 'Y55', 'Y56 5G', 'Y75', 'Y75 5G', 'Y100', 'Y100A', 'Y200 5G', 'Y200e 5G', 'Y200 Pro 5G', 'Y300 5G', 'Y300 Plus 5G', 'Y400 5G', 'Y500 Pro 5G'], 'iPhone': ['iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max', 'iPhone SE (2nd generation)', 'iPhone 12 mini', 'iPhone 12', 'iPhone 12 Pro', 'iPhone 12 Pro Max', 'iPhone 13 mini', 'iPhone 13', 'iPhone 13 Pro', 'iPhone 13 Pro Max', 'iPhone SE (3rd generation)', 'iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max', 'iPhone 15', 'iPhone 15 Plus', 'iPhone 15 Pro', 'iPhone 15 Pro Max', 'iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 16e', 'iPhone 17', 'iPhone 17 Pro', 'iPhone 17 Pro Max', 'iPhone Air'], 'Infinix': ['Smart 5', 'Smart 6', 'Smart 7', 'Smart 8', 'Smart 8 HD', 'Smart 9', 'Smart 9 HD', 'Smart 10', 'Hot 10', 'Hot 10 Play', 'Hot 11', 'Hot 11S', 'Hot 12', 'Hot 12 Play', 'Hot 20', 'Hot 20 5G', 'Hot 30', 'Hot 30i', 'Hot 40', 'Hot 40 Pro', 'Hot 50', 'Hot 50 Pro+', 'Hot 50i', 'Hot 60', 'Hot 60 Pro', 'Hot 60 Pro+', 'Note 10', 'Note 11', 'Note 12', 'Note 12 Pro', 'Note 12 5G', 'Note 30', 'Note 30 5G', 'Note 30 Pro', 'Note 40', 'Note 40 Pro', 'Note 40 Pro+', 'Note 50', 'Note 50 Pro', 'Note 50 Pro+', 'Zero 5G', 'Zero 20', 'Zero 30 5G', 'Zero 40 5G', 'Zero Flip', 'GT 10 Pro', 'GT 20 Pro', 'GT 30 Pro', 'GT 50 Pro']};

/* ---------------- Phone catalogue ---------------- */
window.PHONES = [
  {
    id: "samsung-a15",
    brand: "Samsung",
    model: "Galaxy A15 5G",
    variant: "6 GB / 128 GB",
    price: 16999, mrp: 19999, color: "Light Blue",
    accent: "#4f6bed", tag: "Best seller", rating: 4.3, reviews: 1284,
    screen: "6.5\" Super AMOLED 90Hz", camera: "50 MP + 5 MP + 2 MP", battery: "5000 mAh", processor: "MediaTek Dimensity 6100+",
    highlights: ["90Hz AMOLED display", "3 years OS updates", "50 MP dual camera"],
    emi: { down: 3000, months: 24, monthly: 779 },
    stock: 6
  },
  {
    id: "samsung-a35",
    brand: "Samsung",
    model: "Galaxy A35 5G",
    variant: "8 GB / 128 GB",
    price: 33999, mrp: 39999, color: "Awesome Navy",
    accent: "#2b4b8f", tag: "Popular", rating: 4.5, reviews: 874,
    screen: "6.6\" Super AMOLED 120Hz", camera: "50 MP OIS + 8 MP + 5 MP", battery: "5000 mAh", processor: "Exynos 1380",
    highlights: ["OIS camera", "IP67 water resistant", "4 OS upgrades"],
    emi: { down: 5000, months: 24, monthly: 1329 },
    stock: 4
  },
  {
    id: "redmi-note-14-pro",
    brand: "Redmi",
    model: "Redmi Note 14 Pro+ 5G",
    variant: "8 GB / 256 GB",
    price: 21999, mrp: 24999, color: "Midnight Black",
    accent: "#d94f3d", tag: "Best value", rating: 4.4, reviews: 2110,
    screen: "6.67\" AMOLED 120Hz", camera: "200 MP OIS + 8 MP", battery: "5000 mAh 45W", processor: "Snapdragon 7s Gen 2",
    highlights: ["200 MP camera", "45W fast charging", "IP68 rating"],
    emi: { down: 4000, months: 24, monthly: 1049 },
    stock: 8
  },
  {
    id: "redmi-note-14",
    brand: "Redmi",
    model: "Redmi Note 14 5G",
    variant: "6 GB / 128 GB",
    price: 13999, mrp: 15999, color: "Sage Green",
    accent: "#3f8f6b", tag: "Under ₹15k", rating: 4.2, reviews: 1567,
    screen: "6.67\" AMOLED 120Hz", camera: "108 MP + 2 MP", battery: "5000 mAh 35W", processor: "MediaTek Dimensity 7025",
    highlights: ["AMOLED at this price", "35W charging", "Gorilla Glass 5"],
    emi: { down: 2000, months: 24, monthly: 649 },
    stock: 11
  },
  {
    id: "realme-14x",
    brand: "realme",
    model: "realme 14x 5G",
    variant: "6 GB / 128 GB",
    price: 12999, mrp: 14999, color: "Sunny Oasis",
    accent: "#f0a020", tag: "New launch", rating: 4.1, reviews: 642,
    screen: "6.67\" IPS LCD 120Hz", camera: "50 MP + 2 MP", battery: "5000 mAh 33W", processor: "Dimensity 6100+",
    highlights: ["120Hz display", "Rainwater smart touch", "33W charging"],
    emi: { down: 2000, months: 24, monthly: 599 },
    stock: 9
  },
  {
    id: "realme-narzo-70",
    brand: "realme",
    model: "Narzo 70 5G",
    variant: "6 GB / 128 GB",
    price: 10999, mrp: 12999, color: "Dark Purple",
    accent: "#7b4bd8", tag: "", rating: 4.0, reviews: 918,
    screen: "6.67\" IPS 120Hz", camera: "50 MP + 2 MP", battery: "5000 mAh 45W", processor: "Dimensity 6100+",
    highlights: ["45W SuperVOOC", "GT Mode gaming", "5G ready"],
    emi: { down: 1500, months: 24, monthly: 529 },
    stock: 7
  },
  {
    id: "vivo-v30-lite",
    brand: "vivo",
    model: "vivo V30 Lite 5G",
    variant: "8 GB / 128 GB",
    price: 16999, mrp: 18999, color: "Rose Gold",
    accent: "#e0568a", tag: "", rating: 4.2, reviews: 431,
    screen: "6.67\" AMOLED 120Hz", camera: "50 MP OIS + 8 MP", battery: "5000 mAh 44W", processor: "Dimensity 6300",
    highlights: ["Slim 7.99 mm body", "OIS camera", "44W charging"],
    emi: { down: 3000, months: 24, monthly: 779 },
    stock: 5
  },
  {
    id: "vivo-t3x",
    brand: "vivo",
    model: "vivo T3x 5G",
    variant: "6 GB / 128 GB",
    price: 10499, mrp: 11999, color: "Crystal Purple",
    accent: "#8e6bd6", tag: "Budget pick", rating: 4.0, reviews: 1102,
    screen: "6.67\" LCD 120Hz", camera: "50 MP + 2 MP", battery: "5000 mAh 44W", processor: "Dimensity 6300",
    highlights: ["Military-grade durability", "120Hz display", "44W flash charge"],
    emi: { down: 1500, months: 24, monthly: 499 },
    stock: 10
  },
  {
    id: "oppo-a3-pro",
    brand: "OPPO",
    model: "OPPO A3 Pro 5G",
    variant: "8 GB / 256 GB",
    price: 11999, mrp: 13999, color: "Vivo Blue",
    accent: "#2f6fb5", tag: "", rating: 4.1, reviews: 386,
    screen: "6.67\" 120Hz LCD", camera: "50 MP + 2 MP", battery: "5000 mAh 45W", processor: "Dimensity 6300",
    highlights: ["Water drop resistance", "45W charging", "Splash-touch"],
    emi: { down: 2000, months: 24, monthly: 549 },
    stock: 6
  },
  {
    id: "oppo-reno12",
    brand: "OPPO",
    model: "OPPO Reno12 5G",
    variant: "8 GB / 256 GB",
    price: 25999, mrp: 28999, color: "Nebula Silver",
    accent: "#5b7fa6", tag: "", rating: 4.3, reviews: 512,
    screen: "6.7\" AMOLED 120Hz", camera: "50 MP + 8 MP", battery: "5000 mAh 45W", processor: "Dimensity 7200",
    highlights: ["3D curved display", "AI portrait", "45W SUPERVOOC"],
    emi: { down: 4000, months: 24, monthly: 1249 },
    stock: 3
  },
  {
    id: "oneplus-nord-ce4-lite",
    brand: "OnePlus",
    model: "Nord CE4 Lite 5G",
    variant: "8 GB / 128 GB",
    price: 17999, mrp: 19999, color: "Super Silver",
    accent: "#c1432f", tag: "Fast charging", rating: 4.4, reviews: 779,
    screen: "6.67\" AMOLED 120Hz", camera: "50 MP + 8 MP", battery: "5500 mAh 80W", processor: "Snapdragon 695",
    highlights: ["80W SUPERVOOC", "3.5 mm headphone jack", "Alert slider"],
    emi: { down: 3000, months: 24, monthly: 829 },
    stock: 5
  },
  {
    id: "moto-g85",
    brand: "Motorola",
    model: "Edge 50 Fusion 5G",
    variant: "8 GB / 256 GB",
    price: 17999, mrp: 19999, color: "Marshmallow Blue",
    accent: "#3c7d6e", tag: "", rating: 4.3, reviews: 604,
    screen: "6.7\" pOLED 144Hz", camera: "50 MP OIS + 13 MP", battery: "5000 mAh 68W", processor: "Snapdragon 7s Gen 2",
    highlights: ["144Hz pOLED", "Ready to run", "Clean Android"],
    emi: { down: 3000, months: 24, monthly: 829 },
    stock: 4
  },
  {
    id: "iphone-16",
    brand: "iPhone",
    model: "iPhone 16",
    variant: "8 GB / 128 GB",
    price: 79999, mrp: 89999, color: "Ultramarine",
    accent: "#3a6ea5", tag: "Premium", rating: 4.8, reviews: 954,
    screen: "6.1\" Super Retina XDR", camera: "48 MP + 12 MP", battery: "3561 mAh", processor: "Apple A18",
    highlights: ["Apple A18 chip", "Camera Control button", "1 year brand warranty"],
    emi: { down: 25000, months: 24, monthly: 2499 },
    stock: 2
  },
  {
    id: "iphone-15",
    brand: "iPhone",
    model: "iPhone 15",
    variant: "8 GB / 128 GB",
    price: 68999, mrp: 79999, color: "Blue",
    accent: "#4a7fb5", tag: "", rating: 4.7, reviews: 1420,
    screen: "6.1\" Super Retina XDR", camera: "48 MP + 12 MP", battery: "3349 mAh", processor: "Apple A16",
    highlights: ["Ceramic Shield", "Dynamic Island", "USB-C"],
    emi: { down: 20000, months: 24, monthly: 2199 },
    stock: 3
  },
  {
    id: "tecno-spark-20",
    brand: "Tecno",
    model: "Spark 20 5G",
    variant: "8 GB / 128 GB",
    price: 9499, mrp: 10999, color: "Ufo Blue",
    accent: "#2f7fd4", tag: "Budget king", rating: 4.0, reviews: 1108,
    screen: "6.67\" LCD 120Hz", camera: "50 MP + 2 MP", battery: "5000 mAh 18W", processor: "Dimensity 6100+",
    highlights: ["120Hz display", "Dual stereo speakers", "Elliptic fingerprint"],
    emi: { down: 1000, months: 24, monthly: 449 },
    stock: 12
  },
  {
    id: "nokia-105",
    brand: "Nokia",
    model: "Nokia 105",
    variant: "Single SIM",
    price: 1299, mrp: 1499, color: "Charcoal",
    accent: "#555f6b", tag: "Cash only", rating: 4.1, reviews: 2214,
    screen: "1.77\" QQVGA", camera: "No camera", battery: "800 mAh", processor: null,
    highlights: ["15 days battery", "FM radio", "Torch + dual SIM"],
    emi: null,
    stock: 20
  }
];

/* Curated starter additions for the six requested brands. Specifications are a
   starter dataset, not a live feed; unknown values are deliberately labelled. */
window.PHONES = window.PHONES.filter(p => ["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"].includes(p.brand));
window.PHONES.push(
  {id:"samsung-galaxy-f70-5g",brand:"Samsung",model:"Galaxy F70 5G",variant:"6 GB / 128 GB",price:0,mrp:0,color:"Bold Black / Vivid Violet (confirm stock)",accent:"#315b9b",tag:"Official specs · price to confirm",rating:0,reviews:0,screen:"6.7-inch FHD+ Super AMOLED, 90Hz",displayResolution:"1080 × 2340 (FHD+)",refreshRate:"90 Hz",camera:"50 MP + 5 MP + 2 MP rear; 13 MP front",battery:"5000 mAh (typical)",processor:"Samsung Exynos 1330 octa-core",ram:"6 GB",storage:"128 GB",frontCamera:"13 MP f/2.0",rearCamera:"50 MP + 5 MP + 2 MP; main camera OIS",charging:"25W wired fast charging",network:"5G / 4G LTE / 3G / 2G; dual SIM",os:"Android 16 (manual listed by Samsung)",dimensions:"164.4 × 77.9 × 7.5 mm",weight:"192 g",waterResistance:"Dust and splash resistant (exact IP rating not specified here)",warranty:"Confirm India warranty with shop",sourceUrl:"https://www.samsung.com/in/smartphones/galaxy-f/galaxy-f70-5g-bold-black-128gb-sm-e176ezkbins/",specStatus:"Checked against Samsung India product specification page; verify colour and SKU before sale",highlights:["FHD+ Super AMOLED 90Hz","Exynos 1330","50MP OIS main camera"],emi:null,stock:0},
  {id:"redmi-note-17-pro-5g",brand:"Redmi",model:"Redmi Note 17 Pro 5G",variant:"8 GB / 128 GB",price:0,mrp:0,color:"Confirm with shop",accent:"#c84a3b",tag:"New listing · verify stock",rating:0,reviews:0,screen:"6.83-inch AMOLED, 120Hz",camera:"50 MP + 8 MP rear; 16 MP front",battery:"9000 mAh",processor:"Qualcomm Snapdragon 6s Gen 4",ram:"8 GB",storage:"128 GB",frontCamera:"16 MP",rearCamera:"50 MP + 8 MP",charging:"Not specified",network:"5G",os:"Not specified",warranty:"Confirm with shop",specStatus:"Needs manufacturer cross-check",highlights:["AMOLED display","5G smartphone"],emi:null,stock:0},
  {id:"oppo-find-x10",brand:"OPPO",model:"Find X10",variant:"12 GB / 256 GB",price:0,mrp:0,color:"Confirm with shop",accent:"#3b7a72",tag:"New listing · verify stock",rating:0,reviews:0,screen:"6.59-inch OLED",camera:"200 MP + 50 MP + 200 MP rear; 50 MP front",battery:"8000 mAh",processor:"MediaTek Dimensity 9600M",ram:"12 GB",storage:"256 GB",frontCamera:"50 MP",rearCamera:"200 MP + 50 MP + 200 MP",charging:"Not specified",network:"5G",os:"Android 17 (listing; verify India variant)",warranty:"Confirm with shop",specStatus:"Needs manufacturer cross-check",highlights:["OLED display","5G smartphone"],emi:null,stock:0},
  {id:"vivo-s2-fe",brand:"vivo",model:"S2 FE",variant:"6 GB / 128 GB",price:0,mrp:0,color:"Confirm with shop",accent:"#a85a83",tag:"New listing · verify stock",rating:0,reviews:0,screen:"6.83-inch AMOLED",camera:"50 MP + 2 MP rear; 32 MP front",battery:"10000 mAh",processor:"MediaTek Dimensity 7300e",ram:"6 GB",storage:"128 GB",frontCamera:"32 MP",rearCamera:"50 MP + 2 MP",charging:"Not specified",network:"5G",os:"Android 16 (listing; verify India variant)",warranty:"Confirm with shop",specStatus:"Needs manufacturer cross-check",highlights:["AMOLED display","5G smartphone"],emi:null,stock:0},
  {id:"iphone-18-pro-max",brand:"iPhone",model:"iPhone 18 Pro Max",variant:"12 GB / 256 GB",price:0,mrp:0,color:"Confirm with shop",accent:"#777f91",tag:"New listing · verify stock",rating:0,reviews:0,screen:"6.9-inch display (listing; verify exact panel) ",camera:"48 MP main camera (full camera system to verify)",battery:"5400 mAh (reported; verify)",processor:"Apple A20 Pro (reported; verify)",ram:"12 GB (reported; verify)",storage:"256 GB",frontCamera:"Not specified",rearCamera:"48 MP main; full system not specified",charging:"Not specified",network:"5G",os:"iOS (version to verify)",warranty:"Confirm with shop",specStatus:"Reported listing — verify with Apple India before publishing",highlights:["Premium iPhone listing","Confirm India availability before taking orders"],emi:null,stock:0},
  {id:"infinix-gt-50-pro",brand:"Infinix",model:"GT 50 Pro",variant:"12 GB / 256 GB",price:0,mrp:0,color:"Confirm with shop",accent:"#3975a8",tag:"New listing · verify stock",rating:0,reviews:0,screen:"6.78-inch AMOLED, 144Hz",camera:"50 MP + 8 MP rear; 13 MP front",battery:"6500 mAh",processor:"MediaTek Dimensity 8400 Ultimate",ram:"12 GB",storage:"256 GB",frontCamera:"13 MP",rearCamera:"50 MP + 8 MP",charging:"Not specified",network:"5G",os:"Android 16 (listing; verify India variant)",warranty:"Confirm with shop",specStatus:"Needs manufacturer cross-check",highlights:["144Hz AMOLED display","5G smartphone"],emi:null,stock:0}
);
window.PHONES.forEach(p=>{
  p.price = Number(p.price) > 0 ? 0 : p.price;
  p.mrp = 0;
  p.stock = 0;
  p.tag = p.tag || "Confirm price & stock";
  p.imageUrl = p.imageUrl || "";
  p.sourceUrl = p.sourceUrl || "";
  p.ram = p.ram || ((p.variant||"").match(/([0-9]+\s*GB)\s*\//i)||[])[1] || "Not specified";
  p.storage = p.storage || ((p.variant||"").match(/\/\s*([0-9]+\s*GB)/i)||[])[1] || "Not specified";
  p.frontCamera = p.frontCamera || "Not specified";
  p.rearCamera = p.rearCamera || p.camera || "Not specified";
  p.charging = p.charging || "Not specified";
  p.network = p.network || (/5G/i.test(p.model) ? "5G" : "Not specified");
  p.os = p.os || "Not specified";
  p.displayResolution = p.displayResolution || "Not specified";
  p.refreshRate = p.refreshRate || "Not specified";
  p.weight = p.weight || "Not specified";
  p.dimensions = p.dimensions || "Not specified";
  p.waterResistance = p.waterResistance || "Not specified";
  p.warranty = p.warranty || "Confirm with shop";
  p.specStatus = p.specStatus || "Legacy listing — verify exact variant before sale";
});

/* ---------------- Accessories (enquiry only) ---------------- */
window.ACCESSORIES = [
  { id: "acc-1", name: "Tempered glass + cover combo", price: 349, accent: "#0f8a80" },
  { id: "acc-2", name: "20W fast charger (original)", price: 999, accent: "#3b62c4" },
  { id: "acc-3", name: "TWS earphones (Bluetooth 5.3)", price: 1299, accent: "#b4591f" },
  { id: "acc-4", name: "USB-C braided cable 1m", price: 249, accent: "#7b4bd8" }
];

/* ---------------- Services ---------------- */
window.SERVICES = [
  {
    id: "sim",
    icon: "sim",
    title: "New SIM card",
    lead: "Airtel, Jio, Vi and BSNL prepaid & postpaid — activated with eKYC at the counter.",
    points: ["Aadhaar eKYC done in-store", "Postpaid porting assistance", "Ready in 24–48 hours"],
    steps: ["Choose operator and SIM type", "Submit an enquiry", "Visit the authorised operator / retailer", "Complete official KYC", "Receive SIM after operator approval"]
  },
  {
    id: "recharge",
    icon: "recharge",
    title: "Recharge & bill payment",
    lead: "Operator recharge requests with shop confirmation and official plan links.",
    points: ["Airtel, Jio, Vi and BSNL", "Official plan links", "Pending status until verified"],
    steps: ["Pick operator and plan", "Enter mobile number", "Shop confirms circle and price", "Pay through the agreed channel", "Wait for operator confirmation"]
  },
  {
    id: "phone",
    icon: "phone",
    title: "Order a new phone",
    lead: "Brand-new sealed phones from Samsung, Xiaomi, realme, vivo, OPPO, OnePlus and Apple.",
    points: ["100% sealed, full warranty", "Bill + invoice provided", "Exchange of old phone"],
    steps: ["Browse the catalogue", "Select variant & colour", "Pay full or choose EMI", "Pickup / home delivery", "Warranty card handed over"]
  },
  {
    id: "emi",
    icon: "emi",
    title: "Apply for phone on EMI",
    lead: "Monthly instalments from ₹449 with income documents and instant approval support.",
    points: ["No hidden processing fee", "Tenures of 6 to 36 months", "Approval support at the counter"],
    steps: ["Select the phone", "Enter income & KYC details", "Shop verifies documents", "Approval & agreement", "Phone handed over"]
  }
];

/* ---------------- Offers ---------------- */
window.OFFERS = [
  { title: "Up to ₹2,000 off on exchange", note: "Working 5G phones only · instant valuation", tag: "Exchange" },
  { title: "Free tempered glass on 5G phones", note: "Purchase any 5G handset this month", tag: "Freebie" },
  { title: "Zero processing fee on EMI", note: "On 12-month and longer tenures", tag: "EMI" }
];

/* ---------------- FAQ ---------------- */
window.FAQS = [
  { q: "How long does SIM activation take?", a: "The telecom operator sets the verification and activation timeline. TAJ COMMUNICATION can assist with the enquiry but cannot guarantee activation time." },
  { q: "Is the recharge instant?", a: "This website records a request only. Recharge is complete only after the operator or authorised provider confirms it." },
  { q: "Which documents are needed for a new SIM?", a: "Bring original identity and address proof accepted by the chosen operator. Complete eKYC or digital KYC only through the operator's authorised process." },
  { q: "How do I port my number?", a: "Send PORT followed by your 10-digit number to 1900 from the number being ported, then use the valid UPC and complete the recipient operator's process. Jammu & Kashmir porting may take up to 15 working days." },
  { q: "Are phone prices and stock guaranteed?", a: "No. Product stock, current price, warranty and delivery terms must be confirmed by the shop before payment." }
];

/* No unverified customer testimonials are displayed. */
window.REVIEWS = [];
