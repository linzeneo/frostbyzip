import { addDays } from "./frost-data";

export type CropCategory = "warm-season" | "cool-season" | "herbs-flowers";
export type FrostTolerance = "Hardy" | "Half-Hardy" | "Tender" | "Very Tender";

export interface CropSpec {
  id: string;
  name: string;
  guideSlug?: string;
  category: CropCategory;
  frostTolerance: FrostTolerance;
  /** Weeks BEFORE last spring frost to start seeds indoors: [earliestWeeksBefore, latestWeeksBefore] */
  startIndoorsWeeksBefore: [number, number] | null;
  /** Days before transplant start to begin hardening off */
  hardenOffDays: number;
  /** Weeks relative to last spring frost for transplanting outdoors (negative = before frost, positive = after frost) */
  transplantWeeksFromFrost: [number, number] | null;
  /** Weeks relative to last spring frost for direct sowing outdoors (negative = before frost, positive = after frost) */
  directSowWeeksFromFrost: [number, number] | null;
  soilTempMinF: number;
  soilTempOptF: string;
  seedDepthIn: string;
  spacingIn: string;
  daysToMaturity: number;
  defaultSelected: boolean;
  quickTip: string;
}

export interface DateWindow {
  start: string;
  end: string;
}

export interface ComputedCropSchedule {
  crop: CropSpec;
  startIndoors: DateWindow | null;
  hardenOff: DateWindow | null;
  transplant: DateWindow | null;
  directSow: DateWindow | null;
  estFirstHarvest: string;
}

export const CROPS: CropSpec[] = [
  {
    id: "tomatoes",
    name: "Tomatoes",
    guideSlug: "tomatoes",
    category: "warm-season",
    frostTolerance: "Very Tender",
    startIndoorsWeeksBefore: [8, 6],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [1, 3],
    directSowWeeksFromFrost: null,
    soilTempMinF: 60,
    soilTempOptF: "70–85°F",
    seedDepthIn: "1/4 in",
    spacingIn: "24–36 in",
    daysToMaturity: 75,
    defaultSelected: true,
    quickTip: "Wait until night lows stay above 50°F before transplanting.",
  },
  {
    id: "peppers",
    name: "Peppers",
    guideSlug: "peppers",
    category: "warm-season",
    frostTolerance: "Very Tender",
    startIndoorsWeeksBefore: [10, 8],
    hardenOffDays: 10,
    transplantWeeksFromFrost: [2, 4],
    directSowWeeksFromFrost: null,
    soilTempMinF: 65,
    soilTempOptF: "80–85°F",
    seedDepthIn: "1/4 in",
    spacingIn: "18–24 in",
    daysToMaturity: 75,
    defaultSelected: true,
    quickTip: "Use a seedling heat mat (80°F) for fast, uniform germination.",
  },
  {
    id: "lettuce",
    name: "Lettuce",
    guideSlug: "lettuce",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: [6, 4],
    hardenOffDays: 5,
    transplantWeeksFromFrost: [-4, -1],
    directSowWeeksFromFrost: [-4, 2],
    soilTempMinF: 40,
    soilTempOptF: "55–70°F",
    seedDepthIn: "1/8 in",
    spacingIn: "8–12 in",
    daysToMaturity: 45,
    defaultSelected: true,
    quickTip: "Sow in small batches every 2 weeks until summer heat arrives.",
  },
  {
    id: "cucumbers",
    name: "Cucumbers",
    guideSlug: "cucumbers",
    category: "warm-season",
    frostTolerance: "Very Tender",
    startIndoorsWeeksBefore: [4, 3],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [1, 3],
    directSowWeeksFromFrost: [1, 4],
    soilTempMinF: 65,
    soilTempOptF: "70–85°F",
    seedDepthIn: "1/2–1 in",
    spacingIn: "12–24 in",
    daysToMaturity: 58,
    defaultSelected: true,
    quickTip: "Use biodegradable pots if starting indoors to avoid root shock.",
  },
  {
    id: "basil",
    name: "Basil",
    guideSlug: "basil",
    category: "herbs-flowers",
    frostTolerance: "Very Tender",
    startIndoorsWeeksBefore: [6, 4],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [2, 4],
    directSowWeeksFromFrost: [2, 5],
    soilTempMinF: 65,
    soilTempOptF: "70–80°F",
    seedDepthIn: "1/4 in",
    spacingIn: "10–12 in",
    daysToMaturity: 60,
    defaultSelected: true,
    quickTip: "Cold nights below 45°F stunt basil—never rush it outdoors.",
  },
  {
    id: "broccoli",
    name: "Broccoli",
    guideSlug: "broccoli",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: [8, 6],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [-4, -2],
    directSowWeeksFromFrost: [-4, -1],
    soilTempMinF: 45,
    soilTempOptF: "60–75°F",
    seedDepthIn: "1/4–1/2 in",
    spacingIn: "18–24 in",
    daysToMaturity: 65,
    defaultSelected: true,
    quickTip: "Thrives in cool spring air; harvest main head before buds yellow.",
  },
  {
    id: "carrots",
    name: "Carrots",
    guideSlug: "carrots",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [-4, 2],
    soilTempMinF: 45,
    soilTempOptF: "55–75°F",
    seedDepthIn: "1/4 in",
    spacingIn: "2–3 in",
    daysToMaturity: 70,
    defaultSelected: true,
    quickTip: "Direct sow only in loose, rock-free soil; keep surface moist for 14 days.",
  },
  {
    id: "zucchini",
    name: "Zucchini",
    guideSlug: "zucchini",
    category: "warm-season",
    frostTolerance: "Tender",
    startIndoorsWeeksBefore: [4, 3],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [1, 3],
    directSowWeeksFromFrost: [1, 4],
    soilTempMinF: 65,
    soilTempOptF: "70–85°F",
    seedDepthIn: "1 in",
    spacingIn: "24–36 in",
    daysToMaturity: 52,
    defaultSelected: true,
    quickTip: "Direct-sown zucchini catches up quickly once soil warms past 65°F.",
  },
  {
    id: "beans",
    name: "Bush Beans",
    guideSlug: "beans",
    category: "warm-season",
    frostTolerance: "Tender",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [1, 4],
    soilTempMinF: 60,
    soilTempOptF: "70–80°F",
    seedDepthIn: "1 in",
    spacingIn: "3–4 in",
    daysToMaturity: 55,
    defaultSelected: true,
    quickTip: "Cold wet soil rots bean seeds—wait until soil hits at least 60°F.",
  },
  {
    id: "peas",
    name: "Sugar Snap Peas",
    guideSlug: "peas",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [-6, -2],
    soilTempMinF: 40,
    soilTempOptF: "55–68°F",
    seedDepthIn: "1 in",
    spacingIn: "2–3 in",
    daysToMaturity: 60,
    defaultSelected: true,
    quickTip: "Plant as soon as soil can be worked; provide a 4–6 ft trellis.",
  },
  {
    id: "spinach",
    name: "Spinach",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [-6, -2],
    soilTempMinF: 38,
    soilTempOptF: "45–65°F",
    seedDepthIn: "1/2 in",
    spacingIn: "3–4 in",
    daysToMaturity: 42,
    defaultSelected: false,
    quickTip: "Germinates in cool soil and bolts rapidly when daylength exceeds 14 hours.",
  },
  {
    id: "kale",
    name: "Kale",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: [6, 4],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [-4, -1],
    directSowWeeksFromFrost: [-4, 1],
    soilTempMinF: 45,
    soilTempOptF: "60–75°F",
    seedDepthIn: "1/4–1/2 in",
    spacingIn: "12–18 in",
    daysToMaturity: 55,
    defaultSelected: false,
    quickTip: "Light frosts sweeten kale leaves; ideal for early spring and fall beds.",
  },
  {
    id: "strawberries",
    name: "Strawberries",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: [12, 10],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [-3, 0],
    directSowWeeksFromFrost: null,
    soilTempMinF: 45,
    soilTempOptF: "60–75°F",
    seedDepthIn: "Surface",
    spacingIn: "12–18 in",
    daysToMaturity: 90,
    defaultSelected: false,
    quickTip: "Bare-root crowns transplant 3 weeks before frost; keep crowns at soil line.",
  },
  {
    id: "sweet-corn",
    name: "Sweet Corn",
    category: "warm-season",
    frostTolerance: "Tender",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [1, 4],
    soilTempMinF: 60,
    soilTempOptF: "65–85°F",
    seedDepthIn: "1–1.5 in",
    spacingIn: "8–12 in",
    daysToMaturity: 78,
    defaultSelected: false,
    quickTip: "Plant in blocks of at least 4×4 rows for reliable wind pollination.",
  },
  {
    id: "squash-pumpkin",
    name: "Squash & Pumpkin",
    category: "warm-season",
    frostTolerance: "Tender",
    startIndoorsWeeksBefore: [4, 3],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [2, 4],
    directSowWeeksFromFrost: [2, 4],
    soilTempMinF: 65,
    soilTempOptF: "70–90°F",
    seedDepthIn: "1 in",
    spacingIn: "36–48 in",
    daysToMaturity: 95,
    defaultSelected: false,
    quickTip: "Give vining squash rich compost and 3–4 feet of sprawl or sturdy trellis.",
  },
  {
    id: "radishes",
    name: "Radishes",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [-5, 2],
    soilTempMinF: 40,
    soilTempOptF: "55–75°F",
    seedDepthIn: "1/2 in",
    spacingIn: "1–2 in",
    daysToMaturity: 26,
    defaultSelected: false,
    quickTip: "Fastest spring crop—harvest promptly before roots get pithy in heat.",
  },
  {
    id: "onions",
    name: "Onions",
    category: "cool-season",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: [12, 10],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [-4, -2],
    directSowWeeksFromFrost: [-4, -2],
    soilTempMinF: 45,
    soilTempOptF: "60–75°F",
    seedDepthIn: "1/4 in",
    spacingIn: "4–6 in",
    daysToMaturity: 100,
    defaultSelected: false,
    quickTip: "Choose long-day varieties in northern US states and short-day in the South.",
  },
  {
    id: "cilantro",
    name: "Cilantro",
    category: "herbs-flowers",
    frostTolerance: "Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [-3, 2],
    soilTempMinF: 45,
    soilTempOptF: "55–70°F",
    seedDepthIn: "1/4–1/2 in",
    spacingIn: "4–6 in",
    daysToMaturity: 50,
    defaultSelected: false,
    quickTip: "Direct sow slow-bolt varieties every 3 weeks; dislikes root disturbance.",
  },
  {
    id: "eggplant",
    name: "Eggplant",
    category: "warm-season",
    frostTolerance: "Very Tender",
    startIndoorsWeeksBefore: [10, 8],
    hardenOffDays: 10,
    transplantWeeksFromFrost: [2, 4],
    directSowWeeksFromFrost: null,
    soilTempMinF: 70,
    soilTempOptF: "75–85°F",
    seedDepthIn: "1/4 in",
    spacingIn: "18–24 in",
    daysToMaturity: 75,
    defaultSelected: false,
    quickTip: "Loves even more heat than tomatoes; transplant only once nights top 55°F.",
  },
  {
    id: "watermelon",
    name: "Watermelon",
    category: "warm-season",
    frostTolerance: "Very Tender",
    startIndoorsWeeksBefore: [4, 3],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [2, 4],
    directSowWeeksFromFrost: [2, 4],
    soilTempMinF: 70,
    soilTempOptF: "75–90°F",
    seedDepthIn: "1 in",
    spacingIn: "36–48 in",
    daysToMaturity: 85,
    defaultSelected: false,
    quickTip: "Warm soil with black mulch in Zones 4–6 to hit 70°F planting temps.",
  },
  {
    id: "beets",
    name: "Beets",
    category: "cool-season",
    frostTolerance: "Half-Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [-4, 2],
    soilTempMinF: 45,
    soilTempOptF: "55–75°F",
    seedDepthIn: "1/2 in",
    spacingIn: "3–4 in",
    daysToMaturity: 55,
    defaultSelected: false,
    quickTip: "Each seed cluster sprouts 2–4 seedlings; thin to 3 inches when 2 inches tall.",
  },
  {
    id: "marigolds",
    name: "Marigolds",
    category: "herbs-flowers",
    frostTolerance: "Tender",
    startIndoorsWeeksBefore: [6, 4],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [1, 3],
    directSowWeeksFromFrost: [1, 4],
    soilTempMinF: 60,
    soilTempOptF: "70–75°F",
    seedDepthIn: "1/4 in",
    spacingIn: "8–12 in",
    daysToMaturity: 50,
    defaultSelected: false,
    quickTip: "Classic companion border for tomatoes and peppers; blooms all summer.",
  },
  {
    id: "sunflowers",
    name: "Sunflowers",
    category: "herbs-flowers",
    frostTolerance: "Half-Hardy",
    startIndoorsWeeksBefore: null,
    hardenOffDays: 0,
    transplantWeeksFromFrost: null,
    directSowWeeksFromFrost: [0, 4],
    soilTempMinF: 55,
    soilTempOptF: "65–75°F",
    seedDepthIn: "1 in",
    spacingIn: "12–24 in",
    daysToMaturity: 75,
    defaultSelected: false,
    quickTip: "Direct sow on the north side of beds so tall stalks do not shade veggies.",
  },
  {
    id: "zinnias",
    name: "Zinnias",
    category: "herbs-flowers",
    frostTolerance: "Tender",
    startIndoorsWeeksBefore: [4, 3],
    hardenOffDays: 7,
    transplantWeeksFromFrost: [1, 3],
    directSowWeeksFromFrost: [1, 4],
    soilTempMinF: 65,
    soilTempOptF: "70–80°F",
    seedDepthIn: "1/4 in",
    spacingIn: "8–12 in",
    daysToMaturity: 65,
    defaultSelected: false,
    quickTip: "Direct sow in warm soil for vigorous cut flowers that draw pollinators.",
  },
];

export const CROP_BY_ID: Record<string, CropSpec> = Object.fromEntries(
  CROPS.map((crop) => [crop.id, crop])
);

export function calculateCropSchedule(
  crop: CropSpec,
  lastFrostIso: string
): ComputedCropSchedule {
  const startIndoors: DateWindow | null = crop.startIndoorsWeeksBefore
    ? {
        start: addDays(lastFrostIso, -crop.startIndoorsWeeksBefore[0] * 7),
        end: addDays(lastFrostIso, -crop.startIndoorsWeeksBefore[1] * 7),
      }
    : null;

  const transplant: DateWindow | null = crop.transplantWeeksFromFrost
    ? {
        start: addDays(lastFrostIso, crop.transplantWeeksFromFrost[0] * 7),
        end: addDays(lastFrostIso, crop.transplantWeeksFromFrost[1] * 7),
      }
    : null;

  const hardenOff: DateWindow | null =
    transplant && crop.hardenOffDays > 0
      ? {
          start: addDays(transplant.start, -crop.hardenOffDays),
          end: addDays(transplant.start, -1),
        }
      : null;

  const directSow: DateWindow | null = crop.directSowWeeksFromFrost
    ? {
        start: addDays(lastFrostIso, crop.directSowWeeksFromFrost[0] * 7),
        end: addDays(lastFrostIso, crop.directSowWeeksFromFrost[1] * 7),
      }
    : null;

  const outdoorAnchor = transplant?.start ?? directSow?.start ?? lastFrostIso;
  const estFirstHarvest = addDays(outdoorAnchor, crop.daysToMaturity);

  return {
    crop,
    startIndoors,
    hardenOff,
    transplant,
    directSow,
    estFirstHarvest,
  };
}

export function calculateAllCropSchedules(
  lastFrostIso: string,
  crops: CropSpec[] = CROPS
): ComputedCropSchedule[] {
  if (!lastFrostIso) return [];
  return crops.map((crop) => calculateCropSchedule(crop, lastFrostIso));
}
