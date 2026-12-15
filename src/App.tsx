import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

/* =========================================================
   DATA & CONSTANTS
   ========================================================= */
type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY';
type SizeOption = 'S' | 'M' | 'L' | 'XL';
type SideOption = 'left' | 'right';

interface ProductItem {
  id: string;
  code: string;
  name: string;
  priceUsd: number;
  x: number;
  y: number;
  side: SideOption;
  color: string;
  swatches: string[];
  z: number;
  description: string;
  composition: string;
  fitCare: string;
}

interface LookData {
  id: string;
  num: string;
  collab: string;
  brandA: string;
  brandB: string;
  season: string;
  image: string;
  box: [number, number, number, number];
  items: ProductItem[];
}

interface BagItem {
  key: string;
  lookId: string;
  collab: string;
  item: ProductItem;
  size: SizeOption;
  color: string;
  qty: number;
}

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  decimals: number;
}

const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rate: 1, decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79, decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', rate: 151, decimals: 0 },
};

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'JPY'];
const SIZES: SizeOption[] = ['S', 'M', 'L', 'XL'];

const IMG_W = 1744;
const IMG_H = 2336;
const TRANSITION_MS = 1150;

const LOOKS: LookData[] = [
  {
    id: 'look-01',
    num: '01',
    collab: 'Asker × KODA',
    brandA: 'ASKER',
    brandB: 'KODA',
    season: 'AW26',
    image:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045212_ac4848bb-f365-4841-af88-2aeed5407ae1.png&w=1400&q=85',
    box: [0.298, 0.196, 0.727, 0.822],
    items: [
      {
        id: 'ak-07-trench',
        code: 'AK 07',
        name: 'AK 07 Tech Trench',
        priceUsd: 1240,
        x: 0.44,
        y: 0.38,
        side: 'left',
        color: 'Carbon',
        swatches: ['#1d1d1d', '#4a4c48', '#6b5d4a'],
        z: 2.6,
        description:
          'Oversized storm trench in a matte ripstop shell, with modular webbing straps, articulated sleeves and a stowable storm collar.',
        composition: '100% 3-layer polyamide ripstop with DWR membrane and bonded micro-taped seams.',
        fitCare: 'Relaxed architectural cut. Spot clean or cold gentle wash; hang dry away from direct heat.',
      },
      {
        id: 'ak-07-boot',
        code: 'AK 07',
        name: 'AK 07 Strap Boot',
        priceUsd: 560,
        x: 0.64,
        y: 0.80,
        side: 'right',
        color: 'Black',
        swatches: ['#141414', '#5a5a5a'],
        z: 3.4,
        description:
          'High-collar tactical boot with quick-release ankle straps, gusseted ballistic tongue and lugged Vibram-profile outsole.',
        composition: 'Full-grain matte calfskin upper, Cordura shaft panels, vulcanized rubber lug sole.',
        fitCare: 'True to European sizing. Wipe with damp cloth and condition leather seasonally.',
      },
    ],
  },
  {
    id: 'look-02',
    num: '02',
    collab: 'Vesper × RUNE',
    brandA: 'VESPER',
    brandB: 'RUNE',
    season: 'SS27',
    image:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045214_3657bb3f-99c0-4369-998c-8b5197604f41.png&w=1400&q=85',
    box: [0.308, 0.134, 0.702, 0.882],
    items: [
      {
        id: 'vr-03-parka',
        code: 'VR 03',
        name: 'VR 03 Padded Parka',
        priceUsd: 980,
        x: 0.47,
        y: 0.27,
        side: 'left',
        color: 'Slate',
        swatches: ['#4f555c', '#1c1d1f', '#8e9296'],
        z: 2.5,
        description:
          'Insulated three-layer shell parka in brushed slate nylon, featuring taped baffle chambers, drop shoulders and concealed magnetic storm placket.',
        composition: 'Shell: 100% recycled matte nylon. Fill: 120g hydrophobic thermal synthetic down.',
        fitCare: 'Boxy cropped volume. Machine wash cold on delicate cycle; tumble dry low with dryer balls.',
      },
      {
        id: 'vr-03-trouser',
        code: 'VR 03',
        name: 'VR 03 Cargo Trouser',
        priceUsd: 340,
        x: 0.60,
        y: 0.62,
        side: 'right',
        color: 'Black',
        swatches: ['#151515', '#3e4246'],
        z: 2.8,
        description:
          'Articulated technical cargo trousers with gusseted bellow pockets, darted knees and an integrated cinch-cord hem.',
        composition: '72% polyamide, 28% elastane stretch double-weave with water-repellent finish.',
        fitCare: 'Tapered relaxed leg. Cold wash inside out; do not iron taped pocket trims.',
      },
      {
        id: 'vr-03-runner',
        code: 'VR 03',
        name: 'VR 03 Track Runner',
        priceUsd: 290,
        x: 0.43,
        y: 0.85,
        side: 'left',
        color: 'Black',
        swatches: ['#161616', '#5c5f63'],
        z: 3.5,
        description:
          'Low-profile trail runner with monofilament ripstop upper, speed-lace locking toggle and dual-density sculpted midsole.',
        composition: 'Engineered mono-mesh upper, TPU heel stabilizer, EVA + carbon-rubber tread.',
        fitCare: 'Standard fit; size up if between sizes. Brush off dry dirt and air dry.',
      },
    ],
  },
  {
    id: 'look-03',
    num: '03',
    collab: 'Morrow × TEKTON',
    brandA: 'MORROW',
    brandB: 'TEKTON',
    season: 'AW26',
    image:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045216_ac1176b8-e8d4-468d-88be-328498028c08.png&w=1400&q=85',
    box: [0.329, 0.118, 0.652, 0.908],
    items: [
      {
        id: 'mt-11-jumpsuit',
        code: 'MT 11',
        name: 'MT 11 Utility Jumpsuit',
        priceUsd: 1120,
        x: 0.48,
        y: 0.29,
        side: 'left',
        color: 'Olive Black',
        swatches: ['#292c25', '#171717', '#55584c'],
        z: 2.4,
        description:
          'Full-length utility boiler suit in waxed olive-black twill, rigged with chest load-bearing harness, two-way AquaGuard zip and pleated back yoke.',
        composition: '65% high-density organic cotton, 35% nylon waxed cavalry twill; anodized aluminum hardware.',
        fitCare: 'Structured utilitarian fit with internal waist drawcord. Dry clean only.',
      },
      {
        id: 'mt-11-boot',
        code: 'MT 11',
        name: 'MT 11 Field Boot',
        priceUsd: 480,
        x: 0.56,
        y: 0.89,
        side: 'right',
        color: 'Black',
        swatches: ['#141414', '#393b36'],
        z: 3.5,
        description:
          'Reinforced rubberized leather field boot with protective mudguard rand, speed-hook lacing and deep-lugged traction sole.',
        composition: 'Rubberized bovine leather, neoprene ankle collar, stitched storm-welt outsole.',
        fitCare: 'True to size. Remove insoles to air after heavy wear; clean mudguard with mild soap.',
      },
    ],
  },
  {
    id: 'look-04',
    num: '04',
    collab: 'Lumen × AISO',
    brandA: 'LUMEN',
    brandB: 'AISO',
    season: 'SS27',
    image:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045217_f3be0027-62dd-4889-af3e-fc1181d1458f.png&w=1400&q=85',
    box: [0.335, 0.107, 0.680, 0.907],
    items: [
      {
        id: 'la-05-coat',
        code: 'LA 05',
        name: 'LA 05 Layered Coat',
        priceUsd: 1460,
        x: 0.44,
        y: 0.33,
        side: 'left',
        color: 'Bone',
        swatches: ['#e3dfd7', '#c5bfb5', '#2a2a28'],
        z: 2.5,
        description:
          'Architectural double-layered overcoat in bone technical cotton-poly, built with detachable inner gilet, asymmetric storm flap and raw bonded seams.',
        composition: '58% crisp Japanese cotton, 42% membrane-backed polyester; laser-cut bonded hems.',
        fitCare: 'Generous drape. Specialist dry clean recommended to preserve matte ceramic coating.',
      },
      {
        id: 'la-05-trouser',
        code: 'LA 05',
        name: 'LA 05 Wide Trouser',
        priceUsd: 380,
        x: 0.57,
        y: 0.70,
        side: 'right',
        color: 'Chalk',
        swatches: ['#d8d5ce', '#b5b1a8'],
        z: 2.8,
        description:
          'Fluid wide-leg trousers in water-repellent chalk gabardine, cut with deep front pleats and concealed snap ankle adjusters.',
        composition: '100% high-twist technical wool-poly gabardine with stain-resistant nano treatment.',
        fitCare: 'Full-length wide silhouette. Gentle cold wash or steam press on low.',
      },
      {
        id: 'la-05-boot',
        code: 'LA 05',
        name: 'LA 05 Cloud Boot',
        priceUsd: 420,
        x: 0.49,
        y: 0.90,
        side: 'left',
        color: 'Cream',
        swatches: ['#dcd8cf', '#9c988f'],
        z: 3.6,
        description:
          'Sculpted chelsea-hybrid boot in matte cream elastomer and tumbled calfskin, set on a bulbous lightweight EVA platform.',
        composition: 'Molded natural rubber shell, supple leather shaft, ultra-light blown EVA sole.',
        fitCare: 'Relaxed toe box. Clean exterior shell with damp microfiber cloth.',
      },
    ],
  },
  {
    id: 'look-05',
    num: '05',
    collab: 'Nord × HALE',
    brandA: 'NORD',
    brandB: 'HALE',
    season: 'AW26',
    image:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_045219_ae6b1137-5e4b-4005-9c88-c7b2f22908b6.png&w=1400&q=85',
    box: [0.294, 0.181, 0.708, 0.871],
    items: [
      {
        id: 'nh-09-cape',
        code: 'NH 09',
        name: 'NH 09 Shell Cape',
        priceUsd: 1340,
        x: 0.46,
        y: 0.36,
        side: 'left',
        color: 'Deep Navy',
        swatches: ['#1c2331', '#141414', '#39455c'],
        z: 2.5,
        description:
          'Draped three-layer waterproof shell cape in deep navy micro-twill, engineered with structured three-point hood, side pass-through zips and ultrasonic seam tape.',
        composition: '100% 3L ePTFE waterproof breathable micro-twill, 28,000mm hydrostatic head.',
        fitCare: 'Oversized poncho drape. Wash cold with technical shell detergent; reactivate DWR on low heat.',
      },
      {
        id: 'nh-09-trouser',
        code: 'NH 09',
        name: 'NH 09 Pleat Trouser',
        priceUsd: 460,
        x: 0.58,
        y: 0.68,
        side: 'right',
        color: 'Black',
        swatches: ['#141414', '#2c303a'],
        z: 2.8,
        description:
          'Voluminous triple-pleated wide trousers in dense black technical wool, finished with an internal webbing belt and crisp architectural drape.',
        composition: '60% virgin merino wool, 40% high-tenacity Cordura nylon.',
        fitCare: 'Wide cropped-to-full drape. Dry clean or steam; hang by waistband clips.',
      },
    ],
  },
];

/* =========================================================
   HELPERS
   ========================================================= */
function formatMoney(usdAmount: number, currency: CurrencyConfig, rateOverride?: number): string {
  const rate = rateOverride ?? currency.rate;
  const converted = usdAmount * rate;
  return `${currency.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  })}`;
}

interface FigGeometry {
  imgLeft: number;
  imgTop: number;
  imgW: number;
  imgH: number;
  shadowLeft: number;
  shadowTop: number;
  shadowW: number;
  shadowH: number;
}

function computeFigureGeometry(box: [number, number, number, number], vw: number, vh: number): FigGeometry {
  const [x0, y0, x1, y1] = box;
  const isPhone = vw <= 640;
  const targetSubjH = vh * (isPhone ? 0.6 : 0.8);
  const feetY = vh * (isPhone ? 0.78 : 0.905);
  const boxH = y1 - y0;
  const boxW = x1 - x0;

  let imgH = targetSubjH / boxH;
  let imgW = imgH * (IMG_W / IMG_H);

  const maxSubjW = vw * (isPhone ? 0.62 : 0.5);
  const subjW = imgW * boxW;
  if (subjW > maxSubjW) {
    const scale = maxSubjW / subjW;
    imgW *= scale;
    imgH *= scale;
  }

  const centerFracX = (x0 + x1) / 2;
  const imgLeft = vw * 0.5 - centerFracX * imgW;
  const imgTop = feetY - y1 * imgH;

  const shadowW = imgW * boxW * 1.25;
  const shadowH = shadowW * 0.16;
  const shadowLeft = centerFracX * imgW;
  const shadowTop = y1 * imgH;

  return { imgLeft, imgTop, imgW, imgH, shadowLeft, shadowTop, shadowW, shadowH };
}

function computeHotspotPlacement(
  item: ProductItem,
  geom: FigGeometry,
  vw: number
): { side: SideOption; shiftPx: number } {
  const isPhone = vw <= 640;
  const tagW = isPhone ? 150 : 186;
  const offset = isPhone ? 24 : 40;
  const margin = 12;
  const dotScreenX = geom.imgLeft + item.x * geom.imgW;

  const fitsLeft = dotScreenX - offset - tagW >= margin;
  const fitsRight = dotScreenX + offset + tagW <= vw - margin;

  let side: SideOption = item.side;
  if (side === 'left' && !fitsLeft && fitsRight) {
    side = 'right';
  } else if (side === 'right' && !fitsRight && fitsLeft) {
    side = 'left';
  }

  let shiftPx = 0;
  if (side === 'right') {
    const tagRight = dotScreenX + offset + tagW;
    const tagLeft = dotScreenX + offset;
    if (tagRight > vw - margin) {
      shiftPx = vw - margin - tagRight;
    } else if (tagLeft < margin) {
      shiftPx = margin - tagLeft;
    }
  } else {
    const tagLeft = dotScreenX - offset - tagW;
    const tagRight = dotScreenX - offset;
    if (tagLeft < margin) {
      shiftPx = margin - tagLeft;
    } else if (tagRight > vw - margin) {
      shiftPx = vw - margin - tagRight;
    }
  }

  return { side, shiftPx };
}

function CropImage({
  src,
  alt,
  x,
  y,
  z,
}: {
  src: string;
  alt: string;
  x: number;
  y: number;
  z: number;
}) {
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: `${z * 100}%`,
        height: 'auto',
        maxWidth: 'none',
        transform: `translate(${-x * 100}%, ${-y * 100}%)`,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    />
  );
}

/* =========================================================
   MAIN COMPONENT
   ========================================================= */
export default function App() {
  const isRecMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('rec');
  }, []);

  /* Viewport */
  const [viewport, setViewport] = useState<{ vw: number; vh: number }>(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ vw: window.innerWidth, vh: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* Intro & Loader state */
  const [loaderPhase, setLoaderPhase] = useState<'idle' | 'in' | 'out' | 'wipe' | 'done'>(
    isRecMode ? 'done' : 'idle'
  );
  const [loaderPct, setLoaderPct] = useState<number>(isRecMode ? 100 : 0);
  const [introReveal, setIntroReveal] = useState<boolean>(false);

  /* Slide & transition state */
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [leavingIdx, setLeavingIdx] = useState<number | null>(null);
  const [transDir, setTransDir] = useState<1 | -1>(1);
  const [transTick, setTransTick] = useState<number>(0);
  const [spotsIn, setSpotsIn] = useState<boolean>(false);
  const [spotsOut, setSpotsOut] = useState<boolean>(false);
  const [openSpotId, setOpenSpotId] = useState<string | null>(null);
  const [squishKey, setSquishKey] = useState<string | null>(null);
  const busyRef = useRef<boolean>(false);
  const wheelLockRef = useRef<number>(0);

  /* Currency & counting animation */
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>('USD');
  const [currMenuOpen, setCurrMenuOpen] = useState<boolean>(false);
  const [animatedRate, setAnimatedRate] = useState<number>(1);
  const rateRef = useRef<number>(1);
  const currAnimRef = useRef<number | null>(null);
  const currRollRef = useRef<HTMLSpanElement | null>(null);

  /* Fullscreen */
  const [isFs, setIsFs] = useState<boolean>(false);
  const fsRollRef = useRef<HTMLSpanElement | null>(null);

  /* Overlays & drawers */
  const [quickView, setQuickView] = useState<{ look: LookData; item: ProductItem } | null>(null);
  const [qvColor, setQvColor] = useState<string>('');
  const [qvSwatchIdx, setQvSwatchIdx] = useState<number>(0);
  const [qvSize, setQvSize] = useState<SizeOption | null>(null);
  const [qvSizeError, setQvSizeError] = useState<boolean>(false);
  const [qvSizeGuide, setQvSizeGuide] = useState<boolean>(false);
  const [qvAdded, setQvAdded] = useState<boolean>(false);
  const [qvFlash, setQvFlash] = useState<boolean>(false);

  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [removingBagKeys, setRemovingBagKeys] = useState<Record<string, boolean>>({});
  const [bagPulse, setBagPulse] = useState<boolean>(false);
  const [displayBagCount, setDisplayBagCount] = useState<number>(0);
  const bagNumRef = useRef<HTMLSpanElement | null>(null);
  const bagLabelRef = useRef<HTMLButtonElement | null>(null);

  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [indexOpen, setIndexOpen] = useState<boolean>(false);
  const [accountOpen, setAccountOpen] = useState<boolean>(false);
  const [savedLooks, setSavedLooks] = useState<string[]>(['look-01', 'look-04']);

  /* Toast */
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);

  /* Zoom lens */
  const [lensState, setLensState] = useState<{
    active: boolean;
    closing: boolean;
    x: number;
    y: number;
    figLeft: number;
    figTop: number;
    figW: number;
    figH: number;
  } | null>(null);

  /* DOM refs for high-frequency animations & parallax */
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const prevWordmarkRef = useRef<HTMLDivElement | null>(null);
  const [prevWordmarkCollab, setPrevWordmarkCollab] = useState<string | null>(null);

  const activeLayerRef = useRef<HTMLDivElement | null>(null);
  const leavingLayerRef = useRef<HTMLDivElement | null>(null);
  const activeFigRef = useRef<HTMLDivElement | null>(null);
  const activeFigInRef = useRef<HTMLDivElement | null>(null);
  const leavingFigRef = useRef<HTMLDivElement | null>(null);
  const seamRef = useRef<HTMLDivElement | null>(null);

  const tagRefs = useRef<Record<string, HTMLDivElement | null>>({});

  /* Info animated text state (swaps mid-transition) */
  const [shownInfoLook, setShownInfoLook] = useState<LookData>(LOOKS[0]);
  const infoLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const collabMarkInnerRef = useRef<HTMLDivElement | null>(null);
  const [shownCollabLook, setShownCollabLook] = useState<LookData>(LOOKS[0]);

  /* Parallax & Drag state */
  const parallaxRef = useRef<{ tx: number; ty: number; sx: number; sy: number; dragWordDx: number }>({
    tx: 0,
    ty: 0,
    sx: 0,
    sy: 0,
    dragWordDx: 0,
  });

  const dragRef = useRef<{
    down: boolean;
    dragging: boolean;
    startX: number;
    startY: number;
    dx: number;
    onHit: boolean;
    lensTimer: number | null;
    lensActive: boolean;
  }>({
    down: false,
    dragging: false,
    startX: 0,
    startY: 0,
    dx: 0,
    onHit: false,
    lensTimer: null,
    lensActive: false,
  });

  /* Custom Cursor refs */
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const cursorLabelRef = useRef<HTMLSpanElement | null>(null);
  const cursorStateRef = useRef<{ x: number; y: number; label: string; hover: boolean; down: boolean }>({
    x: -100,
    y: -100,
    label: '',
    hover: false,
    down: false,
  });

  const anyModalOpen = Boolean(quickView || bagOpen || searchOpen || indexOpen || accountOpen);
  const currentCurrency = CURRENCIES[currencyCode];
  const currentLook = LOOKS[activeIdx];

  /* =========================================================
     RECORDING MODE & BODY CLASSES
     ========================================================= */
  useEffect(() => {
    if (isRecMode) {
      document.body.classList.add('rec');
    }
    return () => {
      document.body.classList.remove('rec');
      document.body.classList.remove('fs');
      document.body.classList.remove('chrome-in');
    };
  }, [isRecMode]);

  /* =========================================================
     TOAST HELPER
     ========================================================= */
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  }, []);

  /* =========================================================
     PRELOAD ALL 5 IMAGES + INTRO SEQUENCE
     ========================================================= */
  useEffect(() => {
    let cancelled = false;

    const preloadAll = Promise.all(
      LOOKS.map(
        (look) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.referrerPolicy = 'no-referrer';
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = look.image;
          })
      )
    );

    const safetyTimeout = new Promise<void>((resolve) => window.setTimeout(resolve, 3500));

    const triggerLook01Reveal = () => {
      if (cancelled) return;
      setIntroReveal(true);
      document.body.classList.add('chrome-in');
      window.setTimeout(() => {
        if (!cancelled) setSpotsIn(true);
      }, 850);
    };

    Promise.race([preloadAll, safetyTimeout]).then(() => {
      if (cancelled) return;

      if (isRecMode) {
        triggerLook01Reveal();
        return;
      }

      setLoaderPhase('in');

      const start = performance.now();
      const duration = 1100;
      const tickCount = (now: number) => {
        if (cancelled) return;
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setLoaderPct(Math.round(eased * 100));
        if (p < 1) {
          requestAnimationFrame(tickCount);
        } else {
          setLoaderPhase('out');
          window.setTimeout(() => {
            if (cancelled) return;
            setLoaderPhase('wipe');
            window.setTimeout(() => {
              if (cancelled) return;
              triggerLook01Reveal();
            }, 450);
            window.setTimeout(() => {
              if (cancelled) return;
              setLoaderPhase('done');
            }, 1050);
          }, 420);
        }
      };
      requestAnimationFrame(tickCount);
    });

    return () => {
      cancelled = true;
    };
  }, [isRecMode]);

  /* =========================================================
     WORDMARK FIT TO WIDTH
     ========================================================= */
  const fitWordmarkElement = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;
      el.style.fontSize = '';
      const maxWidth = viewport.vw * (isFs ? 1.25 : 0.94);
      const rect = el.getBoundingClientRect();
      if (rect.width > maxWidth && rect.width > 0) {
        const currentFs = parseFloat(window.getComputedStyle(el).fontSize);
        el.style.fontSize = `${currentFs * (maxWidth / rect.width)}px`;
      }
    },
    [viewport.vw, isFs]
  );

  useLayoutEffect(() => {
    fitWordmarkElement(wordmarkRef.current);
    fitWordmarkElement(prevWordmarkRef.current);
  }, [fitWordmarkElement, activeIdx, prevWordmarkCollab, transTick]);

  /* Wordmark intro letter roll */
  useEffect(() => {
    if (!introReveal || !wordmarkRef.current) return;
    const letters = wordmarkRef.current.querySelectorAll<HTMLElement>('.wm-ch > i');
    letters.forEach((ch, idx) => {
      ch.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
        {
          duration: 950,
          delay: idx * 40,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'both',
        }
      );
    });
  }, [introReveal]);

  /* =========================================================
     SLIDE TRANSITION: go(n, dir)
     ========================================================= */
  const go = useCallback(
    (targetIdx: number, explicitDir?: 1 | -1) => {
      if (busyRef.current) return;
      const total = LOOKS.length;
      const nextIdx = ((targetIdx % total) + total) % total;
      if (nextIdx === activeIdx) return;

      const dir: 1 | -1 =
        explicitDir ?? (nextIdx > activeIdx ? 1 : -1);

      busyRef.current = true;
      setOpenSpotId(null);
      setSpotsOut(true);
      setSpotsIn(false);

      const oldCollab = LOOKS[activeIdx].collab.toUpperCase();
      setPrevWordmarkCollab(oldCollab);

      setLeavingIdx(activeIdx);
      setActiveIdx(nextIdx);
      setTransDir(dir);
      setTransTick((t) => t + 1);

      // Info lines out -> swap -> in
      infoLineRefs.current.forEach((el, idx) => {
        if (!el) return;
        el.animate(
          [{ transform: 'translateY(0%)' }, { transform: `translateY(${dir > 0 ? '-110%' : '110%'})` }],
          {
            duration: 420,
            delay: idx * 55,
            easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
            fill: 'forwards',
          }
        );
      });

      window.setTimeout(() => {
        setShownInfoLook(LOOKS[nextIdx]);
        requestAnimationFrame(() => {
          infoLineRefs.current.forEach((el, idx) => {
            if (!el) return;
            el.animate(
              [{ transform: `translateY(${dir > 0 ? '110%' : '-110%'})` }, { transform: 'translateY(0%)' }],
              {
                duration: 760,
                delay: idx * 55,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'both',
              }
            );
          });
        });
      }, 420);

      // Collab mark wipe out -> swap -> wipe in
      if (collabMarkInnerRef.current) {
        collabMarkInnerRef.current.animate(
          [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
          { duration: 450, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' }
        );
      }
      window.setTimeout(() => {
        setShownCollabLook(LOOKS[nextIdx]);
        requestAnimationFrame(() => {
          if (collabMarkInnerRef.current) {
            collabMarkInnerRef.current.animate(
              [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
              { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
            );
          }
        });
      }, 450);

      // New hotspots enter at D - 380ms
      window.setTimeout(() => {
        setSpotsOut(false);
        setSpotsIn(true);
      }, TRANSITION_MS - 380);

      // Cleanup after D
      window.setTimeout(() => {
        setLeavingIdx(null);
        setPrevWordmarkCollab(null);
        busyRef.current = false;
      }, TRANSITION_MS);
    },
    [activeIdx]
  );

  /* Run WAAPI clip-path wipe, figure transforms, seam, and wordmark rolls on transition */
  useLayoutEffect(() => {
    if (leavingIdx === null) return;

    const enteringLayer = activeLayerRef.current;
    const leavingLayer = leavingLayerRef.current;
    const enteringFig = activeFigRef.current;
    const leavingFig = leavingFigRef.current;
    const seam = seamRef.current;
    const ease = 'cubic-bezier(0.77, 0, 0.18, 1)';
    const outEase = 'cubic-bezier(0.16, 1, 0.3, 1)';

    const anims: Animation[] = [];

    if (enteringLayer) {
      const fromClip = transDir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
      anims.push(
        enteringLayer.animate([{ clipPath: fromClip }, { clipPath: 'inset(0 0 0 0)' }], {
          duration: TRANSITION_MS,
          easing: ease,
          fill: 'both',
        })
      );
    }

    if (leavingLayer) {
      const toClip = transDir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
      anims.push(
        leavingLayer.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: toClip }], {
          duration: TRANSITION_MS,
          easing: ease,
          fill: 'both',
        })
      );
    }

    if (enteringFig) {
      anims.push(
        enteringFig.animate(
          [
            { transform: `translateX(${transDir * 16}vw) scale(1.06)`, filter: 'blur(6px)' },
            { transform: 'translateX(0vw) scale(1)', filter: 'blur(0px)' },
          ],
          {
            duration: TRANSITION_MS + 150,
            easing: outEase,
            fill: 'none',
          }
        )
      );
    }

    if (leavingFig) {
      anims.push(
        leavingFig.animate(
          [
            { transform: 'translateX(0vw) scale(1)', filter: 'blur(0px)' },
            { transform: `translateX(${-transDir * 22}vw) scale(0.94)`, filter: 'blur(4px)' },
          ],
          {
            duration: TRANSITION_MS,
            easing: ease,
            fill: 'both',
          }
        )
      );
    }

    if (seam) {
      const startX = transDir > 0 ? '100vw' : '0vw';
      const endX = transDir > 0 ? '0vw' : '100vw';
      anims.push(
        seam.animate([{ transform: `translateX(${startX})` }, { transform: `translateX(${endX})` }], {
          duration: TRANSITION_MS,
          easing: ease,
          fill: 'both',
        })
      );
    }

    // Old wordmark letters roll out
    if (prevWordmarkRef.current) {
      const oldChars = prevWordmarkRef.current.querySelectorAll<HTMLElement>('.wm-ch > i');
      oldChars.forEach((ch, idx) => {
        anims.push(
          ch.animate(
            [{ transform: 'translateY(0%)' }, { transform: `translateY(${transDir > 0 ? '-105%' : '105%'})` }],
            {
              duration: 520,
              delay: idx * 18,
              easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
              fill: 'forwards',
            }
          )
        );
      });
    }

    // New wordmark letters roll in
    if (wordmarkRef.current) {
      const newChars = wordmarkRef.current.querySelectorAll<HTMLElement>('.wm-ch > i');
      newChars.forEach((ch, idx) => {
        anims.push(
          ch.animate(
            [{ transform: `translateY(${transDir > 0 ? '105%' : '-105%'})` }, { transform: 'translateY(0%)' }],
            {
              duration: 900,
              delay: 240 + idx * 28,
              easing: outEase,
              fill: 'both',
            }
          )
        );
      });
    }

    return () => {
      anims.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // ignore
        }
      });
    };
  }, [transTick, leavingIdx, transDir]);

  /* =========================================================
     PARALLAX rAF LOOP (60fps DOM-only, zero React renders)
     ========================================================= */
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const p = parallaxRef.current;
      p.sx += (p.tx - p.sx) * 0.06;
      p.sy += (p.ty - p.sy) * 0.06;

      if (activeFigInRef.current) {
        activeFigInRef.current.style.transform = `translate3d(${(p.sx * -18).toFixed(2)}px, ${(
          p.sy * -10
        ).toFixed(2)}px, 0) perspective(1400px) rotateY(${(p.sx * 4).toFixed(3)}deg)`;
      }

      if (wordmarkWrapRef.current) {
        wordmarkWrapRef.current.style.transform = `translate(-50%, -50%) translate3d(${(
          p.sx * 46 +
          p.dragWordDx
        ).toFixed(2)}px, ${(p.sy * 22).toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  /* =========================================================
     CUSTOM CURSOR TRACKER (pointer: fine)
     ========================================================= */
  const setCursorVisuals = useCallback(() => {
    const el = cursorRef.current;
    const labelEl = cursorLabelRef.current;
    if (!el || !labelEl) return;
    const st = cursorStateRef.current;
    el.style.transform = `translate3d(${st.x}px, ${st.y}px, 0)`;
    el.classList.toggle('is-hover', st.hover);
    el.classList.toggle('is-down', st.down);
    el.classList.toggle('has-label', Boolean(st.label));
    if (labelEl.textContent !== st.label) {
      labelEl.textContent = st.label;
    }
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      parallaxRef.current.tx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      parallaxRef.current.ty = e.clientY / Math.max(1, window.innerHeight) - 0.5;

      const st = cursorStateRef.current;
      st.x = e.clientX;
      st.y = e.clientY;

      if (dragRef.current.dragging) {
        st.hover = false;
        st.label = dragRef.current.dx < 0 ? 'Next →' : '← Prev';
        setCursorVisuals();
        return;
      }

      if (dragRef.current.lensActive) {
        st.hover = false;
        st.label = 'Zoom';
        setCursorVisuals();
        return;
      }

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>('[data-cursor]');
      const interactive = target?.closest('button, a, summary, input, [role="button"]');
      st.hover = Boolean(interactive && !target?.closest('.stage-bg-hit'));
      st.label = cursorTarget?.getAttribute('data-cursor') ?? '';
      setCursorVisuals();
    };

    const onPointerDown = () => {
      cursorStateRef.current.down = true;
      setCursorVisuals();
    };

    const onPointerUp = () => {
      cursorStateRef.current.down = false;
      setCursorVisuals();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [setCursorVisuals]);

  /* =========================================================
     CURRENCY SWITCHING (900ms rAF COUNT + LABEL ROLL)
     ========================================================= */
  const selectCurrency = useCallback(
    (nextCode: CurrencyCode) => {
      setCurrMenuOpen(false);
      if (nextCode === currencyCode) return;

      const startRate = rateRef.current;
      const targetRate = CURRENCIES[nextCode].rate;

      if (currRollRef.current) {
        currRollRef.current
          .animate([{ transform: 'translateY(0%)' }, { transform: 'translateY(-110%)' }], {
            duration: 240,
            easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
          })
          .finished.then(() => {
            setCurrencyCode(nextCode);
            currRollRef.current?.animate(
              [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
              { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
            );
          })
          .catch(() => setCurrencyCode(nextCode));
      } else {
        setCurrencyCode(nextCode);
      }

      if (currAnimRef.current) cancelAnimationFrame(currAnimRef.current);
      const t0 = performance.now();
      const dur = 900;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 4); // ease-out quart
        const val = startRate + (targetRate - startRate) * eased;
        rateRef.current = val;
        setAnimatedRate(val);
        if (p < 1) {
          currAnimRef.current = requestAnimationFrame(step);
        } else {
          rateRef.current = targetRate;
          setAnimatedRate(targetRate);
        }
      };
      currAnimRef.current = requestAnimationFrame(step);
    },
    [currencyCode]
  );

  /* Close currency dropdown on outside click */
  useEffect(() => {
    if (!currMenuOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('.curr-wrap')) {
        setCurrMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [currMenuOpen]);

  /* =========================================================
     FULLSCREEN TOGGLE
     ========================================================= */
  const toggleFullscreen = useCallback(() => {
    const nextFs = !isFs;
    if (fsRollRef.current) {
      fsRollRef.current
        .animate([{ transform: 'translateY(0%)' }, { transform: 'translateY(-110%)' }], {
          duration: 220,
          easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
        })
        .finished.then(() => {
          setIsFs(nextFs);
          document.body.classList.toggle('fs', nextFs);
          fsRollRef.current?.animate(
            [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
            { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
          );
        })
        .catch(() => {
          setIsFs(nextFs);
          document.body.classList.toggle('fs', nextFs);
        });
    } else {
      setIsFs(nextFs);
      document.body.classList.toggle('fs', nextFs);
    }
  }, [isFs]);

  /* =========================================================
     KEYBOARD & WHEEL NAVIGATION
     ========================================================= */
  const closeAllOverlays = useCallback(() => {
    setQuickView(null);
    setBagOpen(false);
    setSearchOpen(false);
    setIndexOpen(false);
    setAccountOpen(false);
    setCurrMenuOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllOverlays();
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (anyModalOpen) return;

      if (e.key === 'ArrowRight') {
        go(activeIdx + 1, 1);
      } else if (e.key === 'ArrowLeft') {
        go(activeIdx - 1, -1);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx, anyModalOpen, closeAllOverlays, go, toggleFullscreen]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (anyModalOpen || loaderPhase !== 'done') return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) <= 18) return;

      const now = Date.now();
      if (now < wheelLockRef.current) return;
      wheelLockRef.current = now + 1300;

      if (delta > 0) {
        go(activeIdx + 1, 1);
      } else {
        go(activeIdx - 1, -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [activeIdx, anyModalOpen, go, loaderPhase]);

  /* =========================================================
     BAG COUNT ROLL + FLY TO BAG
     ========================================================= */
  const totalBagQty = useMemo(() => bag.reduce((sum, b) => sum + b.qty, 0), [bag]);

  useEffect(() => {
    if (totalBagQty === displayBagCount) return;
    const el = bagNumRef.current;
    if (!el) {
      setDisplayBagCount(totalBagQty);
      return;
    }
    el.animate([{ transform: 'translateY(0%)' }, { transform: 'translateY(-110%)' }], {
      duration: 280,
      easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
    })
      .finished.then(() => {
        setDisplayBagCount(totalBagQty);
        el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }], {
          duration: 520,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        });
      })
      .catch(() => setDisplayBagCount(totalBagQty));
  }, [totalBagQty, displayBagCount]);

  const commitToBag = useCallback(
    (look: LookData, item: ProductItem, size: SizeOption, color: string) => {
      const key = `${item.id}__${size}__${color}`;
      setBag((prev) => {
        const idx = prev.findIndex((r) => r.key === key);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
          return copy;
        }
        return [...prev, { key, lookId: look.id, collab: look.collab, item, size, color, qty: 1 }];
      });
      setBagPulse(true);
      window.setTimeout(() => setBagPulse(false), 320);
      showToast(`Added — ${item.name}, ${size}`);
    },
    [showToast]
  );

  const flyToBag = useCallback(
    (look: LookData, item: ProductItem, size: SizeOption, color: string, sourceEl?: HTMLElement | null) => {
      const targetEl = bagLabelRef.current;
      if (!sourceEl || !targetEl) {
        commitToBag(look, item, size, color);
        return;
      }

      const sr = sourceEl.getBoundingClientRect();
      const tr = targetEl.getBoundingClientRect();
      const sx = sr.left + sr.width / 2;
      const sy = sr.top + sr.height / 2;
      const ex = tr.left + tr.width / 2;
      const ey = tr.top + tr.height / 2;
      const mx = sx + (ex - sx) * 0.45;
      const my = sy + (ey - sy) * 0.45 - 120;

      const clone = document.createElement('div');
      clone.className = 'fly-thumb';
      const img = document.createElement('img');
      img.src = look.image;
      img.alt = item.name;
      img.referrerPolicy = 'no-referrer';
      img.style.position = 'absolute';
      img.style.left = '50%';
      img.style.top = '50%';
      img.style.width = `${item.z * 0.8 * 100}%`;
      img.style.height = 'auto';
      img.style.maxWidth = 'none';
      img.style.transform = `translate(${-item.x * 100}%, ${-item.y * 100}%)`;
      clone.appendChild(img);
      document.body.appendChild(clone);

      const anim = clone.animate(
        [
          {
            offset: 0,
            transform: `translate3d(${sx}px, ${sy}px, 0) scale(1) rotate(0deg)`,
            borderRadius: '2px',
          },
          {
            offset: 0.45,
            transform: `translate3d(${mx}px, ${my}px, 0) scale(0.7) rotate(-8deg)`,
            borderRadius: '6px',
          },
          {
            offset: 1,
            transform: `translate3d(${ex}px, ${ey}px, 0) scale(0.08) rotate(0deg)`,
            borderRadius: '50%',
          },
        ],
        {
          duration: 950,
          easing: 'cubic-bezier(0.5, 0, 0.3, 1)',
          fill: 'forwards',
        }
      );

      anim.onfinish = () => {
        clone.remove();
        commitToBag(look, item, size, color);
      };
    },
    [commitToBag]
  );

  /* =========================================================
     OPEN QUICK VIEW
     ========================================================= */
  const openQuickView = useCallback((look: LookData, item: ProductItem) => {
    setOpenSpotId(null);
    setQuickView({ look, item });
    setQvColor(item.color);
    setQvSwatchIdx(0);
    setQvSize(null);
    setQvSizeError(false);
    setQvSizeGuide(false);
    setQvAdded(false);
  }, []);

  const handleQuickViewAdd = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!quickView) return;
      if (!qvSize) {
        setQvSizeError(false);
        requestAnimationFrame(() => setQvSizeError(true));
        return;
      }
      setQvSizeError(false);
      setQvAdded(true);
      const heroEl = e.currentTarget.closest('.drawer')?.querySelector<HTMLElement>('.qv-hero');
      flyToBag(quickView.look, quickView.item, qvSize, qvColor, heroEl ?? e.currentTarget);
      window.setTimeout(() => setQvAdded(false), 1600);
    },
    [quickView, qvSize, qvColor, flyToBag]
  );

  const handleAddWholeLook = useCallback(() => {
    const look = currentLook;
    look.items.forEach((item, idx) => {
      window.setTimeout(() => {
        flyToBag(look, item, 'M', item.color, tagRefs.current[item.id] ?? null);
      }, idx * 220);
    });
  }, [currentLook, flyToBag]);

  /* =========================================================
     BAG ACTIONS
     ========================================================= */
  const updateBagQty = useCallback((key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((r) => (r.key === key ? { ...r, qty: r.qty + delta } : r))
        .filter((r) => r.qty > 0)
    );
  }, []);

  const removeBagItem = useCallback((key: string) => {
    setRemovingBagKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      setBag((prev) => prev.filter((r) => r.key !== key));
      setRemovingBagKeys((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }, 380);
  }, []);

  /* =========================================================
     STAGE DRAG + HOLD-TO-ZOOM LENS
     ========================================================= */
  const openZoomLensAt = useCallback((clientX: number, clientY: number) => {
    const figEl = activeFigRef.current;
    if (!figEl) return;
    const rect = figEl.getBoundingClientRect();
    dragRef.current.lensActive = true;
    setOpenSpotId(null);
    setLensState({
      active: true,
      closing: false,
      x: clientX,
      y: clientY,
      figLeft: rect.left,
      figTop: rect.top,
      figW: rect.width,
      figH: rect.height,
    });
    cursorStateRef.current.label = 'Zoom';
    cursorStateRef.current.hover = false;
    setCursorVisuals();
  }, [setCursorVisuals]);

  const closeZoomLens = useCallback(() => {
    if (!dragRef.current.lensActive) return;
    dragRef.current.lensActive = false;
    setLensState((prev) => (prev ? { ...prev, closing: true } : null));
    window.setTimeout(() => {
      setLensState(null);
    }, 240);
  }, []);

  const onStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (anyModalOpen || loaderPhase !== 'done' || busyRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, .nav, .info, .hint, .curr-wrap')) return;

      const onHit = Boolean(target?.closest('.hit'));
      const dr = dragRef.current;
      dr.down = true;
      dr.dragging = false;
      dr.startX = e.clientX;
      dr.startY = e.clientY;
      dr.dx = 0;
      dr.onHit = onHit;

      if (dr.lensTimer) window.clearTimeout(dr.lensTimer);
      if (onHit) {
        dr.lensTimer = window.setTimeout(() => {
          if (dr.down && !dr.dragging) {
            openZoomLensAt(dr.startX, dr.startY);
          }
        }, 200);
      }
    },
    [anyModalOpen, loaderPhase, openZoomLensAt]
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const dr = dragRef.current;
      if (!dr.down) return;

      const dx = e.clientX - dr.startX;
      const dy = e.clientY - dr.startY;
      const dist = Math.hypot(dx, dy);

      if (dr.lensActive) {
        const figEl = activeFigRef.current;
        if (figEl) {
          const rect = figEl.getBoundingClientRect();
          setLensState((prev) =>
            prev
              ? {
                  ...prev,
                  x: e.clientX,
                  y: e.clientY,
                  figLeft: rect.left,
                  figTop: rect.top,
                  figW: rect.width,
                  figH: rect.height,
                }
              : null
          );
        }
        return;
      }

      if (dist > 6 && dr.lensTimer) {
        window.clearTimeout(dr.lensTimer);
        dr.lensTimer = null;
      }

      if (!dr.dragging && Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy) * 0.8) {
        dr.dragging = true;
        setOpenSpotId(null);
        if (activeFigRef.current) {
          activeFigRef.current.style.transition = 'none';
        }
      }

      if (dr.dragging) {
        dr.dx = dx;
        if (activeFigRef.current) {
          activeFigRef.current.style.transform = `translateX(${dx * 0.35}px) rotate(${dx * 0.004}deg)`;
        }
        parallaxRef.current.dragWordDx = -dx * 0.08;
      }
    };

    const onUp = () => {
      const dr = dragRef.current;
      if (!dr.down) return;
      dr.down = false;

      if (dr.lensTimer) {
        window.clearTimeout(dr.lensTimer);
        dr.lensTimer = null;
      }

      if (dr.lensActive) {
        closeZoomLens();
      }

      if (dr.dragging) {
        const dx = dr.dx;
        dr.dragging = false;
        dr.dx = 0;

        if (Math.abs(dx) > 70) {
          if (activeFigRef.current) {
            activeFigRef.current.style.transform = '';
            activeFigRef.current.style.transition = '';
          }
          parallaxRef.current.dragWordDx = 0;
          go(dx < 0 ? activeIdx + 1 : activeIdx - 1, dx < 0 ? 1 : -1);
        } else {
          if (activeFigRef.current) {
            activeFigRef.current.style.transition = 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)';
            activeFigRef.current.style.transform = 'translateX(0px) rotate(0deg)';
            window.setTimeout(() => {
              if (activeFigRef.current) {
                activeFigRef.current.style.transition = '';
                activeFigRef.current.style.transform = '';
              }
            }, 720);
          }
          parallaxRef.current.dragWordDx = 0;
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [activeIdx, closeZoomLens, go]);

  /* =========================================================
     SEARCH RESULTS
     ========================================================= */
  const allCatalogEntries = useMemo(
    () =>
      LOOKS.flatMap((look, lookIdx) =>
        look.items.map((item) => ({
          look,
          lookIdx,
          item,
        }))
      ),
    []
  );

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allCatalogEntries;
    return allCatalogEntries.filter(
      ({ look, item }) =>
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        look.collab.toLowerCase().includes(q) ||
        look.season.toLowerCase().includes(q)
    );
  }, [allCatalogEntries, searchQuery]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 180);
    }
  }, [searchOpen]);

  /* =========================================================
     BAG TOTALS
     ========================================================= */
  const bagSubtotalUsd = useMemo(
    () => bag.reduce((sum, r) => sum + r.item.priceUsd * r.qty, 0),
    [bag]
  );
  const bagShippingUsd = bagSubtotalUsd === 0 || bagSubtotalUsd > 500 ? 0 : 25;
  const bagTotalUsd = bagSubtotalUsd + bagShippingUsd;

  /* =========================================================
     COUNTER DIGITS & LOOK TOTAL
     ========================================================= */
  const tensDigit = Math.floor((activeIdx + 1) / 10);
  const onesDigit = (activeIdx + 1) % 10;
  const infoLookTotalUsd = useMemo(
    () => shownInfoLook.items.reduce((sum, it) => sum + it.priceUsd, 0),
    [shownInfoLook]
  );

  /* =========================================================
     RENDER HELPER FOR WORDMARK LETTERS
     ========================================================= */
  const renderWordmarkChars = (text: string) =>
    Array.from(text).map((ch, i) => {
      const isSpace = ch === ' ';
      const isX = ch === '×';
      return (
        <span key={`${ch}-${i}`} className={`wm-ch${isSpace ? ' is-space' : ''}${isX ? ' is-x' : ''}`}>
          <i>{isSpace ? '\u00A0' : ch}</i>
        </span>
      );
    });

  /* =========================================================
     RENDER HELPER FOR A LOOK LAYER
     ========================================================= */
  const renderLayer = (lookIdx: number, role: 'active' | 'leaving') => {
    const look = LOOKS[lookIdx];
    const geom = computeFigureGeometry(look.box, viewport.vw, viewport.vh);
    const [x0, y0, x1, y1] = look.box;
    const isActive = role === 'active';

    return (
      <div
        key={`${look.id}-${role}`}
        ref={isActive ? activeLayerRef : leavingLayerRef}
        className={`layer${isActive ? ' active' : ''}${isActive && introReveal && leavingIdx === null ? ' intro-reveal' : ''}`}
        style={{ zIndex: isActive ? 2 : 1 }}
      >
        <div
          ref={isActive ? activeFigRef : leavingFigRef}
          className="fig"
          style={{
            left: `${geom.imgLeft}px`,
            top: `${geom.imgTop}px`,
            width: `${geom.imgW}px`,
            height: `${geom.imgH}px`,
          }}
        >
          <div ref={isActive ? activeFigInRef : undefined} className="fig-in">
            <div
              className="fig-shadow"
              style={{
                left: `${geom.shadowLeft}px`,
                top: `${geom.shadowTop}px`,
                width: `${geom.shadowW}px`,
                height: `${geom.shadowH}px`,
              }}
            />

            <img
              className="fig-img"
              src={look.image}
              alt={`${look.collab} — Look ${look.num}`}
              referrerPolicy="no-referrer"
              draggable={false}
            />

            <div
              className="hit"
              data-cursor="Hold · Zoom"
              style={{
                left: `${x0 * 100}%`,
                top: `${y0 * 100}%`,
                width: `${(x1 - x0) * 100}%`,
                height: `${(y1 - y0) * 100}%`,
              }}
            />

            {look.items.map((item, sIdx) => {
              const placement = computeHotspotPlacement(item, geom, viewport.vw);
              const isOpen = isActive && openSpotId === item.id;
              const spotStateClass = isActive
                ? spotsOut
                  ? 'out'
                  : spotsIn
                    ? 'in'
                    : ''
                : spotsOut
                  ? 'out'
                  : '';

              return (
                <div
                  key={item.id}
                  className={`spot side-${placement.side} ${spotStateClass}${isOpen ? ' is-open' : ''}`}
                  style={
                    {
                      left: `${item.x * 100}%`,
                      top: `${item.y * 100}%`,
                      '--sd': `${sIdx * 140}ms`,
                      '--shift': `${placement.shiftPx}px`,
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => {
                    if (isActive) setOpenSpotId(item.id);
                  }}
                  onMouseLeave={() => {
                    if (isActive) setOpenSpotId((cur) => (cur === item.id ? null : cur));
                  }}
                >
                  <span className="spot-dot" />
                  <span className="spot-leg" />
                  <div
                    ref={(el) => {
                      if (isActive) tagRefs.current[item.id] = el;
                    }}
                    role="button"
                    tabIndex={0}
                    className="spot-tag"
                    data-cursor="Quick view"
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickView(look, item);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        openQuickView(look, item);
                      }
                    }}
                  >
                    <span className="spot-name">{item.name}</span>
                    <span className="spot-price">
                      {formatMoney(item.priceUsd, currentCurrency, animatedRate)}
                    </span>
                    <span className="spot-caret" aria-hidden="true">
                      ▸
                    </span>

                    <div className="spot-sizes">
                      {SIZES.map((sz) => {
                        const sKey = `${item.id}-${sz}`;
                        return (
                          <button
                            key={sz}
                            type="button"
                            className={`spot-size-btn${squishKey === sKey ? ' squish' : ''}`}
                            data-cursor={`Add ${sz}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSquishKey(sKey);
                              window.setTimeout(() => setSquishKey(null), 200);
                              flyToBag(look, item, sz, item.color, tagRefs.current[item.id]);
                            }}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  /* =========================================================
     JSX
     ========================================================= */
  return (
    <>
      {/* STAGE */}
      <div
        ref={stageRef}
        className="stage"
        data-cursor="Drag"
        onPointerDown={onStagePointerDown}
      >
        {/* BACKGROUND WORDMARK */}
        <div ref={wordmarkWrapRef} className="wordmark-wrap" aria-hidden="true">
          {prevWordmarkCollab && (
            <div ref={prevWordmarkRef} className="wordmark">
              {renderWordmarkChars(prevWordmarkCollab)}
            </div>
          )}
          <div ref={wordmarkRef} className="wordmark">
            {renderWordmarkChars(currentLook.collab.toUpperCase())}
          </div>
        </div>

        {/* FIGURE LAYERS */}
        <div className="layers">
          {leavingIdx !== null && renderLayer(leavingIdx, 'leaving')}
          {renderLayer(activeIdx, 'active')}
        </div>

        {/* TRANSITION SEAM */}
        {leavingIdx !== null && (
          <div ref={seamRef} className="seam" aria-hidden="true">
            <span className={`seam-label${transDir < 0 ? '' : ' is-left'}`}>
              {currentLook.num} — {currentLook.brandA}
            </span>
          </div>
        )}
      </div>

      {/* NAV */}
      <header className="nav">
        <div className="nav-item-mask nav-logo-box">
          <span className="nav-item-inner" style={{ transitionDelay: '0ms' }}>
            <button
              type="button"
              className="nav-logo"
              onClick={() => {
                closeAllOverlays();
                if (activeIdx !== 0) go(0, -1);
              }}
            >
              OBVERSE
            </button>
          </span>
        </div>

        <div className="nav-item-mask">
          <span className="nav-item-inner" style={{ transitionDelay: '50ms' }}>
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Index"
              data-cursor="Index"
              onClick={() => {
                setSearchOpen(false);
                setBagOpen(false);
                setQuickView(null);
                setAccountOpen(false);
                setIndexOpen((v) => !v);
              }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor" aria-hidden="true">
                <circle cx="1.5" cy="1.5" r="1.2" />
                <circle cx="6.5" cy="1.5" r="1.2" />
                <circle cx="11.5" cy="1.5" r="1.2" />
                <circle cx="1.5" cy="6.5" r="1.2" />
                <circle cx="6.5" cy="6.5" r="1.2" />
                <circle cx="11.5" cy="6.5" r="1.2" />
                <circle cx="1.5" cy="11.5" r="1.2" />
                <circle cx="6.5" cy="11.5" r="1.2" />
                <circle cx="11.5" cy="11.5" r="1.2" />
              </svg>
            </button>
          </span>
        </div>

        <div className="nav-item-mask nav-search-btn">
          <span className="nav-item-inner" style={{ transitionDelay: '100ms' }}>
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Search"
              onClick={() => {
                setIndexOpen(false);
                setBagOpen(false);
                setQuickView(null);
                setAccountOpen(false);
                setSearchOpen((v) => !v);
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 15 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                aria-hidden="true"
              >
                <circle cx="6.5" cy="6.5" r="4.6" />
                <line x1="10" y1="10" x2="13.5" y2="13.5" />
              </svg>
            </button>
          </span>
        </div>

        <div className="nav-item-mask nav-fs-wrap">
          <span className="nav-item-inner" style={{ transitionDelay: '150ms' }}>
            <button type="button" className="ulink" onClick={toggleFullscreen}>
              <span className="roll-clip">
                <span ref={fsRollRef}>{isFs ? 'Exit fullscreen' : 'Fullscreen'}</span>
              </span>
            </button>
          </span>
        </div>

        <div className="nav-right">
          <div className="nav-item-mask" style={{ overflow: 'visible' }}>
            <span
              className="nav-item-inner"
              style={{ transitionDelay: '200ms', overflow: 'visible' }}
            >
              <div className={`curr-wrap${currMenuOpen ? ' open' : ''}`}>
                <button
                  type="button"
                  className="ulink"
                  aria-expanded={currMenuOpen}
                  onClick={() => setCurrMenuOpen((v) => !v)}
                >
                  <span className="roll-clip">
                    <span ref={currRollRef}>{currencyCode}</span>
                  </span>
                  <span className="curr-caret" aria-hidden="true">
                    ▾
                  </span>
                </button>
                <div className="curr-menu" role="menu">
                  {CURRENCY_ORDER.map((code) => (
                    <button
                      key={code}
                      type="button"
                      role="menuitem"
                      className={`curr-opt${code === currencyCode ? ' active' : ''}`}
                      onClick={() => selectCurrency(code)}
                    >
                      <span>{code}</span>
                      <span>{CURRENCIES[code].symbol}</span>
                    </button>
                  ))}
                </div>
              </div>
            </span>
          </div>

          <div className="nav-item-mask nav-account-wrap">
            <span className="nav-item-inner" style={{ transitionDelay: '250ms' }}>
              <button
                type="button"
                className="ulink"
                onClick={() => {
                  setSearchOpen(false);
                  setIndexOpen(false);
                  setQuickView(null);
                  setBagOpen(false);
                  setAccountOpen(true);
                }}
              >
                Account
              </button>
            </span>
          </div>

          <div className="nav-item-mask">
            <span className="nav-item-inner" style={{ transitionDelay: '300ms' }}>
              <button
                ref={bagLabelRef}
                type="button"
                className="ulink bag-btn"
                onClick={() => {
                  setSearchOpen(false);
                  setIndexOpen(false);
                  setQuickView(null);
                  setAccountOpen(false);
                  setBagOpen(true);
                }}
              >
                <span className={`bag-word${bagPulse ? ' pulse' : ''}`}>Bag</span>
                <span>(</span>
                <span className="bag-num-clip">
                  <span ref={bagNumRef} className="bag-num-inner">
                    {displayBagCount}
                  </span>
                </span>
                <span>)</span>
              </button>
            </span>
          </div>
        </div>
      </header>

      {/* SLIDE COUNTER (TOP-LEFT) */}
      <div className="counter-wrap" aria-live="polite">
        <div className="counter-row">
          <div className="reel-group">
            <div className="reel">
              <div
                className="reel-col"
                style={{
                  transform: `translateY(${introReveal ? -tensDigit : 1}em)`,
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
            </div>
            <div className="reel">
              <div
                className="reel-col delay-2"
                style={{
                  transform: `translateY(${introReveal ? -onesDigit : 1}em)`,
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
            </div>
          </div>
          <span className="counter-total">/0{LOOKS.length}</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              transform: `scaleX(${introReveal ? (activeIdx + 1) / LOOKS.length : 0})`,
            }}
          />
        </div>
      </div>

      {/* ARROWS */}
      <button
        type="button"
        className="arrow-btn arrow-prev"
        aria-label="Previous look"
        onClick={() => go(activeIdx - 1, -1)}
      >
        <svg width="7" height="10" viewBox="0 0 7 10" fill="currentColor" aria-hidden="true">
          <polygon points="7,0 0,5 7,10" />
        </svg>
      </button>

      <button
        type="button"
        className="arrow-btn arrow-next"
        aria-label="Next look"
        onClick={() => go(activeIdx + 1, 1)}
      >
        <svg width="7" height="10" viewBox="0 0 7 10" fill="currentColor" aria-hidden="true">
          <polygon points="0,0 7,5 0,10" />
        </svg>
      </button>

      {/* INFO (BOTTOM-LEFT) */}
      <div className="info">
        <span className="info-mask">
          <span
            ref={(el) => {
              infoLineRefs.current[0] = el;
            }}
            className="info-line info-title"
          >
            {shownInfoLook.collab}
          </span>
        </span>
        <span className="info-mask">
          <span
            ref={(el) => {
              infoLineRefs.current[1] = el;
            }}
            className="info-line info-title"
          >
            Season: {shownInfoLook.season}
          </span>
        </span>

        <span className="info-mask info-meta-gap">
          <span
            ref={(el) => {
              infoLineRefs.current[2] = el;
            }}
            className="info-line info-meta"
          >
            This look {shownInfoLook.items.length} positions
          </span>
        </span>
        <span className="info-mask">
          <span
            ref={(el) => {
              infoLineRefs.current[3] = el;
            }}
            className="info-line info-meta"
          >
            Size: S-M-L-XL
          </span>
        </span>

        <div className="info-total-row">
          <span className="info-mask">
            <span
              ref={(el) => {
                infoLineRefs.current[4] = el;
              }}
              className="info-line"
            >
              Total:{' '}
              <span className="info-total-price">
                {formatMoney(infoLookTotalUsd, currentCurrency, animatedRate)}
              </span>
            </span>
          </span>
          <button
            type="button"
            className="info-plus"
            aria-label="Add entire look in size M"
            data-cursor="Add look"
            onClick={handleAddWholeLook}
          >
            +
          </button>
        </div>
      </div>

      {/* COLLAB MARK (BOTTOM-RIGHT) */}
      <div className="collab-mark" aria-hidden="true">
        <div ref={collabMarkInnerRef} className="collab-mark-inner">
          <div>{shownCollabLook.brandA}</div>
          <div>×</div>
          <div>{shownCollabLook.brandB}</div>
        </div>
      </div>

      {/* HINT (BOTTOM-CENTRE) */}
      <div className="hint">
        <span className="hint-drag">
          <strong>DRAG</strong> TO BROWSE
        </span>
        <div className="dots" role="tablist" aria-label="Look selector">
          {LOOKS.map((l, idx) => (
            <button
              key={l.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              aria-label={`Look ${l.num}`}
              data-cursor={l.num}
              className={`dot-btn${idx === activeIdx ? ' active' : ''}`}
              onClick={() => {
                if (idx !== activeIdx) go(idx, idx > activeIdx ? 1 : -1);
              }}
            >
              <span className="dot-line" />
            </button>
          ))}
        </div>
        <span className="hint-zoom">
          <strong>HOLD</strong> TO ZOOM
        </span>
      </div>

      {/* HOLD-TO-ZOOM LENS */}
      {lensState && (
        <div
          className="lens-wrap"
          style={{
            transform: `translate3d(${lensState.x}px, ${lensState.y}px, 0)`,
          }}
        >
          <div className={`lens-circle${lensState.closing ? ' closing' : ''}`}>
            <img
              className="lens-img"
              src={currentLook.image}
              alt=""
              referrerPolicy="no-referrer"
              style={{
                width: `${lensState.figW * 2.4}px`,
                height: `${lensState.figH * 2.4}px`,
                left: `${115 - (lensState.x - lensState.figLeft) * 2.4}px`,
                top: `${115 - (lensState.y - lensState.figTop) * 2.4}px`,
              }}
            />
            <span className="lens-chip">2.4×</span>
          </div>
        </div>
      )}

      {/* SCRIM */}
      <div
        className={`scrim${anyModalOpen ? ' open' : ''}`}
        onClick={closeAllOverlays}
      />

      {/* QUICK VIEW DRAWER */}
      <aside className={`drawer${quickView ? ' open' : ''}`} aria-label="Quick view">
        {quickView && (
          <>
            <div className="drawer-head">
              <span>
                {quickView.look.collab} — {quickView.look.num}/0{LOOKS.length}
              </span>
              <button
                type="button"
                className="close-round"
                aria-label="Close quick view"
                onClick={() => setQuickView(null)}
              >
                ×
              </button>
            </div>

            <div className="drawer-scroll">
              <div className="qv-hero">
                <div key={quickView.item.id} className="qv-crop-wrap">
                  <div className={`qv-crop-pan${qvFlash ? ' swatch-flash' : ''}`}>
                    <CropImage
                      src={quickView.look.image}
                      alt={quickView.item.name}
                      x={quickView.item.x}
                      y={quickView.item.y}
                      z={quickView.item.z}
                    />
                  </div>
                </div>
                <span className="qv-detail-chip">DETAIL · 300%</span>
              </div>

              <div key={`body-${quickView.item.id}`} className="qv-body">
                <div className="qv-code qv-reveal" style={{ '--rd': '0ms' } as React.CSSProperties}>
                  {quickView.item.code} · {quickView.look.season}
                </div>
                <h2 className="qv-name qv-reveal" style={{ '--rd': '45ms' } as React.CSSProperties}>
                  {quickView.item.name}
                </h2>
                <div className="qv-price qv-reveal" style={{ '--rd': '90ms' } as React.CSSProperties}>
                  {formatMoney(quickView.item.priceUsd, currentCurrency, animatedRate)}
                </div>
                <p className="qv-desc qv-reveal" style={{ '--rd': '135ms' } as React.CSSProperties}>
                  {quickView.item.description}
                </p>

                <div className="qv-section qv-reveal" style={{ '--rd': '180ms' } as React.CSSProperties}>
                  <div className="qv-label-row">
                    <span>COLOUR</span>
                    <span className="qv-label-right">{qvColor}</span>
                  </div>
                  <div className="swatch-row">
                    {quickView.item.swatches.map((hex, i) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Select swatch ${i + 1}`}
                        className={`swatch-btn${qvSwatchIdx === i ? ' active' : ''}`}
                        style={{ backgroundColor: hex }}
                        onClick={() => {
                          setQvSwatchIdx(i);
                          setQvColor(i === 0 ? quickView.item.color : `${quickView.item.color} 0${i + 1}`);
                          setQvFlash(true);
                          window.setTimeout(() => setQvFlash(false), 180);
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="qv-section qv-reveal" style={{ '--rd': '225ms' } as React.CSSProperties}>
                  <div className="qv-label-row">
                    <span>SIZE</span>
                    <button
                      type="button"
                      className={`qv-label-right${qvSizeError ? ' error' : ''}`}
                      onClick={() => setQvSizeGuide((v) => !v)}
                    >
                      {qvSizeError ? 'Select a size' : 'Size guide'}
                    </button>
                  </div>
                  <div className={`size-grid${qvSizeError ? ' shake' : ''}`}>
                    {SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`size-tile${qvSize === sz ? ' active' : ''}`}
                        onClick={() => {
                          setQvSize(sz);
                          setQvSizeError(false);
                        }}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  {qvSizeGuide && (
                    <div className="size-guide-box">
                      <span>S · 46</span>
                      <span>M · 48</span>
                      <span>L · 50</span>
                      <span>XL · 52</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`add-btn qv-reveal${qvAdded ? ' added' : ''}`}
                  style={{ '--rd': '270ms' } as React.CSSProperties}
                  onClick={handleQuickViewAdd}
                >
                  <span className="add-btn-fill" />
                  <span className="add-btn-label">
                    {qvAdded
                      ? 'Added ✓'
                      : `Add to bag … ${formatMoney(quickView.item.priceUsd, currentCurrency, animatedRate)}`}
                  </span>
                </button>

                <div className="accordion qv-reveal" style={{ '--rd': '315ms' } as React.CSSProperties}>
                  <details>
                    <summary>
                      <span>Composition</span>
                      <span className="acc-plus">+</span>
                    </summary>
                    <div className="acc-body">{quickView.item.composition}</div>
                  </details>
                  <details>
                    <summary>
                      <span>Fit &amp; care</span>
                      <span className="acc-plus">+</span>
                    </summary>
                    <div className="acc-body">{quickView.item.fitCare}</div>
                  </details>
                  <details>
                    <summary>
                      <span>Shipping</span>
                      <span className="acc-plus">+</span>
                    </summary>
                    <div className="acc-body">
                      Complimentary express courier on orders over{' '}
                      {formatMoney(500, currentCurrency, animatedRate)}. Dispatched within 24 hours from
                      our Zurich archive.
                    </div>
                  </details>
                </div>
              </div>
            </div>
          </>
        )}
      </aside>

      {/* BAG DRAWER */}
      <aside className={`drawer${bagOpen ? ' open' : ''}`} aria-label="Shopping bag">
        <div className="drawer-head">
          <span>Bag ({totalBagQty})</span>
          <button
            type="button"
            className="close-round"
            aria-label="Close bag"
            onClick={() => setBagOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="drawer-scroll">
          {bag.length === 0 ? (
            <p className="bag-empty">Your bag is empty. Hover a hotspot and tap a size to add.</p>
          ) : (
            <div className="bag-list">
              {bag.map((row, idx) => (
                <div
                  key={row.key}
                  className={`bag-row${removingBagKeys[row.key] ? ' removing' : ''}`}
                  style={{ '--rd': `${idx * 70}ms` } as React.CSSProperties}
                >
                  <div className="bag-thumb">
                    <CropImage
                      src={LOOKS.find((l) => l.id === row.lookId)?.image ?? LOOKS[0].image}
                      alt={row.item.name}
                      x={row.item.x}
                      y={row.item.y}
                      z={row.item.z * 0.8}
                    />
                  </div>
                  <div className="bag-info">
                    <div>
                      <div className="bag-row-title">{row.item.name}</div>
                      <div className="bag-row-meta">
                        {row.collab} · {row.color} · {row.size}
                      </div>
                    </div>
                    <div className="bag-row-bottom">
                      <div className="qty-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => updateBagQty(row.key, -1)}
                        >
                          −
                        </button>
                        <span style={{ fontSize: '12.5px', fontVariantNumeric: 'tabular-nums' }}>
                          {row.qty}
                        </span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => updateBagQty(row.key, 1)}
                        >
                          +
                        </button>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="bag-price">
                          {formatMoney(row.item.priceUsd * row.qty, currentCurrency, animatedRate)}
                        </span>
                        <button
                          type="button"
                          className="bag-remove"
                          onClick={() => removeBagItem(row.key)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="drawer-foot">
          <div className="foot-line">
            <span>Subtotal</span>
            <span>{formatMoney(bagSubtotalUsd, currentCurrency, animatedRate)}</span>
          </div>
          <div className="foot-line">
            <span>Shipping</span>
            <span>
              {bagShippingUsd === 0
                ? 'Free'
                : formatMoney(bagShippingUsd, currentCurrency, animatedRate)}
            </span>
          </div>
          <div className="foot-line total">
            <span>Total</span>
            <span className="foot-val">
              {formatMoney(bagTotalUsd, currentCurrency, animatedRate)}
            </span>
          </div>
          <button
            type="button"
            className="add-btn"
            style={{ marginTop: 0 }}
            onClick={() => {
              if (bag.length === 0) {
                showToast('Add a piece to checkout');
              } else {
                showToast(`Demo checkout — ${totalBagQty} piece${totalBagQty > 1 ? 's' : ''}`);
              }
            }}
          >
            Checkout →
          </button>
        </div>
      </aside>

      {/* ACCOUNT DRAWER */}
      <aside className={`drawer${accountOpen ? ' open' : ''}`} aria-label="Account">
        <div className="drawer-head">
          <span>Account — Lookbook Pass</span>
          <button
            type="button"
            className="close-round"
            aria-label="Close account"
            onClick={() => setAccountOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="drawer-scroll" style={{ paddingTop: '24px' }}>
          <div className="qv-code">ARCHIVE ACCESS · SEASON AW26 / SS27</div>
          <h2 className="qv-name" style={{ marginTop: '8px' }}>
            Studio Member
          </h2>
          <p className="qv-desc">
            Bookmark collaboration looks, switch preferred settlement currency, or jump directly to
            saved silhouettes.
          </p>

          <div className="qv-section">
            <div className="qv-label-row">
              <span>SAVED LOOKS</span>
              <span className="qv-label-right">{savedLooks.length} / 05</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {LOOKS.map((l, idx) => {
                const isSaved = savedLooks.includes(l.id);
                return (
                  <div
                    key={l.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      border: '1px solid var(--line)',
                      borderRadius: '2px',
                    }}
                  >
                    <button
                      type="button"
                      style={{ textAlign: 'left', flex: 1 }}
                      onClick={() => {
                        setAccountOpen(false);
                        if (idx !== activeIdx) go(idx, idx > activeIdx ? 1 : -1);
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>
                        {l.num} — {l.collab}
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--mute)' }}>
                        {l.season} · {l.items.length} pieces
                      </div>
                    </button>
                    <button
                      type="button"
                      className="size-tile"
                      style={{ width: '70px', height: '30px', fontSize: '11px' }}
                      onClick={() => {
                        setSavedLooks((prev) =>
                          prev.includes(l.id) ? prev.filter((id) => id !== l.id) : [...prev, l.id]
                        );
                      }}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* SEARCH OVERLAY */}
      <section className={`search-overlay${searchOpen ? ' open' : ''}`} aria-label="Search archive">
        <div className="search-head">
          <span>Search the archive</span>
          <button
            type="button"
            className="close-round"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          >
            ×
          </button>
        </div>

        <input
          ref={searchInputRef}
          type="text"
          className="search-input"
          placeholder="Trench, boot, parka…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="search-count">
          {searchQuery.trim()
            ? `${filteredSearch.length} ${filteredSearch.length === 1 ? 'PIECE' : 'PIECES'} MATCHING "${searchQuery
                .trim()
                .toUpperCase()}"`
            : `${allCatalogEntries.length} PIECES ACROSS ${LOOKS.length} LOOKS`}
        </div>

        <div className="search-grid">
          {filteredSearch.map(({ look, lookIdx, item }, idx) => (
            <button
              key={item.id}
              type="button"
              className="search-card"
              data-cursor="Open"
              style={{ '--rd': `${idx * 40}ms` } as React.CSSProperties}
              onClick={() => {
                setSearchOpen(false);
                if (lookIdx !== activeIdx) {
                  go(lookIdx, lookIdx > activeIdx ? 1 : -1);
                }
                window.setTimeout(() => {
                  openQuickView(look, item);
                }, lookIdx !== activeIdx ? 420 : 80);
              }}
            >
              <div className="search-thumb">
                <div className="search-thumb-inner">
                  <CropImage
                    src={look.image}
                    alt={item.name}
                    x={item.x}
                    y={item.y}
                    z={item.z * 0.9}
                  />
                </div>
              </div>
              <div className="search-card-name">{item.name}</div>
              <div className="search-card-price">
                {formatMoney(item.priceUsd, currentCurrency, animatedRate)}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* INDEX OVERLAY */}
      <section className={`index-overlay${indexOpen ? ' open' : ''}`} aria-label="Look index">
        <div className="index-head">
          <span>Index — AW26 / SS27 collaborations</span>
          <button
            type="button"
            className="close-round"
            aria-label="Close index"
            onClick={() => setIndexOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="index-grid">
          {LOOKS.map((look, idx) => (
            <button
              key={look.id}
              type="button"
              className={`index-card${idx === activeIdx ? ' active' : ''}`}
              data-cursor="View"
              style={{ '--rd': `${idx * 70}ms` } as React.CSSProperties}
              onClick={() => {
                setIndexOpen(false);
                if (idx !== activeIdx) {
                  window.setTimeout(() => {
                    go(idx, idx > activeIdx ? 1 : -1);
                  }, 180);
                }
              }}
            >
              <div className="index-visual">
                <img
                  className="index-model"
                  src={look.image}
                  alt={look.collab}
                  referrerPolicy="no-referrer"
                  draggable={false}
                />
              </div>
              <div className="index-meta">
                <span className="index-num">{look.num}</span>
                <div>
                  <div className="index-collab">{look.collab}</div>
                  <div className="index-sub">
                    {look.season} · {look.items.length} pcs
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* TOAST */}
      <div className={`toast${toastVisible ? ' show' : ''}`} role="status" aria-live="polite">
        <span className="toast-dot" />
        <span>{toastMsg}</span>
      </div>

      {/* INTRO LOADER */}
      {loaderPhase !== 'done' && (
        <div
          className={`loader${loaderPhase === 'in' ? ' in' : ''}${
            loaderPhase === 'out' ? ' in out' : ''
          }${loaderPhase === 'wipe' ? ' in out wipe-up' : ''}`}
          aria-hidden="true"
        >
          <div className="loader-word">
            {Array.from('OBVERSE').map((ch, idx) => (
              <span key={`${ch}-${idx}`} className="loader-ch">
                <i style={{ transitionDelay: `${idx * 45}ms` }}>{ch}</i>
              </span>
            ))}
          </div>
          <div className="loader-count">{String(loaderPct).padStart(3, '0')}→100</div>
        </div>
      )}

      {/* CUSTOM CURSOR */}
      <div ref={cursorRef} className="cursor" aria-hidden="true">
        <div className="cursor-dot" />
        <span ref={cursorLabelRef} className="cursor-label" />
      </div>
    </>
  );
}
