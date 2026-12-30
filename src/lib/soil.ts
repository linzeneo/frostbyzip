export type SoilMixPreset = "mels" | "veggie" | "organic" | "custom";

export interface SoilMixRatios {
  compostPct: number;
  topsoilPct: number;
  aerationPct: number;
}

export const SOIL_MIX_PRESETS: Record<
  Exclude<SoilMixPreset, "custom">,
  { name: string; description: string; ratios: SoilMixRatios }
> = {
  veggie: {
    name: "Balanced Vegetable Mix (50 / 35 / 15)",
    description: "Screened topsoil, rich compost, and perlite for deep-rooted crops like tomatoes and peppers.",
    ratios: { topsoilPct: 50, compostPct: 35, aerationPct: 15 },
  },
  mels: {
    name: "Classic 3-Part Raised Bed Mix (33 / 33 / 34)",
    description: "Equal parts compost, coco coir/peat moss (base), and coarse vermiculite/perlite for ultra-fluffy drainage.",
    ratios: { topsoilPct: 34, compostPct: 33, aerationPct: 33 },
  },
  organic: {
    name: "Heavy-Feeder Organic Mix (40 / 45 / 15)",
    description: "Extra compost share for squash, brassicas, and leafy greens in newly built beds.",
    ratios: { topsoilPct: 40, compostPct: 45, aerationPct: 15 },
  },
};

export interface RaisedBedInput {
  lengthFt: number;
  widthFt: number;
  depthIn: number;
  bedCount: number;
  ratios: SoilMixRatios;
}

export interface SoilComponentBreakdown {
  label: string;
  pct: number;
  cubicFeet: number;
  cubicYards: number;
  bags15CuFt: number;
}

export interface RaisedBedCalculation {
  cubicFeet: number;
  cubicYards: number;
  liters: number;
  bags15CuFt: number;
  bags20CuFt: number;
  bags075CuFt: number;
  components: SoilComponentBreakdown[];
  isValidRatio: boolean;
}

export function calculateRaisedBedSoil(input: RaisedBedInput): RaisedBedCalculation {
  const lengthFt = Math.max(0, input.lengthFt);
  const widthFt = Math.max(0, input.widthFt);
  const depthFt = Math.max(0, input.depthIn) / 12;
  const bedCount = Math.max(1, Math.round(input.bedCount));

  const cubicFeet = lengthFt * widthFt * depthFt * bedCount;
  const cubicYards = cubicFeet / 27;
  const liters = cubicFeet * 28.3168466;

  const bags15CuFt = Math.ceil(cubicFeet / 1.5);
  const bags20CuFt = Math.ceil(cubicFeet / 2.0);
  const bags075CuFt = Math.ceil(cubicFeet / 0.75);

  const ratioSum =
    input.ratios.topsoilPct + input.ratios.compostPct + input.ratios.aerationPct;
  const isValidRatio = Math.abs(ratioSum - 100) < 0.01;
  const norm = ratioSum > 0 ? ratioSum : 100;

  const makeComp = (label: string, rawPct: number): SoilComponentBreakdown => {
    const pct = (rawPct / norm) * 100;
    const cf = cubicFeet * (pct / 100);
    return {
      label,
      pct: Math.round(pct),
      cubicFeet: cf,
      cubicYards: cf / 27,
      bags15CuFt: Math.ceil(cf / 1.5),
    };
  };

  const components: SoilComponentBreakdown[] = [
    makeComp("Screened Topsoil / Coco Coir Base", input.ratios.topsoilPct),
    makeComp("Finished Compost", input.ratios.compostPct),
    makeComp("Perlite / Coarse Vermiculite", input.ratios.aerationPct),
  ];

  return {
    cubicFeet,
    cubicYards,
    liters,
    bags15CuFt,
    bags20CuFt,
    bags075CuFt,
    components,
    isValidRatio,
  };
}
