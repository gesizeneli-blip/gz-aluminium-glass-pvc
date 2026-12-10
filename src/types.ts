export type Material = 'pvc' | 'alu' | 'glass';

/** How the system behaves -> which opening models are offered */
export type SystemMode = 'swing' | 'slide' | 'fold' | 'fixed' | 'door';
export const MODE_LABELS: Record<SystemMode, string> = {
  swing: 'Me hapje', slide: 'Me shinë (rrëshqitës)', fold: 'Me palosje', fixed: 'Fikse', door: 'Me derë'
};

export type OpenType =
  | 'fixed'
  | 'turn-left'
  | 'turn-right'
  | 'tilt-turn-left'
  | 'tilt-turn-right'
  | 'tilt'
  | 'slide-left'
  | 'slide-right'
  | 'door-left'
  | 'door-right'
  | 'fold-left'
  | 'fold-right';

export const OPEN_LABELS: Record<OpenType, string> = {
  fixed: 'Fikse',
  'turn-left': 'Hapje (menteshë majtas)',
  'turn-right': 'Hapje (menteshë djathtas)',
  'tilt-turn-left': 'Anim + hapje (menteshë majtas)',
  'tilt-turn-right': 'Anim + hapje (menteshë djathtas)',
  tilt: 'Vetëm anim',
  'slide-left': 'Rrëshqitëse ← ',
  'slide-right': 'Rrëshqitëse →',
  'door-left': 'Derë (menteshë majtas)',
  'door-right': 'Derë (menteshë djathtas)',
  'fold-left': 'Palosje (mbledhje majtas)',
  'fold-right': 'Palosje (mbledhje djathtas)'
};

export type ShapeType = 'rect' | 'arch' | 'trapezoid' | 'parallelogram' | 'triangle' | 'oval';
export const SHAPE_LABELS: Record<ShapeType, string> = {
  rect: 'Drejtkëndësh (standard)',
  arch: 'Hark (sipër i harkuar)',
  trapezoid: 'Trapez / pjerrët',
  parallelogram: 'Paralelogram (shkallë: sipër dhe poshtë të pjerrëta)',
  triangle: 'Trekëndësh',
  oval: 'Rrethore / ovale'
};
export interface ShapeDef {
  type: ShapeType;
  /** arch: rise of the arch in mm; parallelogram: height difference between the two vertical sides */
  rise?: number;
  /** trapezoid: height of the lower side in mm */
  lowH?: number;
  /** trapezoid / parallelogram: which side is lower */
  lowSide?: 'left' | 'right';
  /** triangle: apex position, % of width from the left */
  apex?: number;
}

export interface Cell {
  open: OpenType;
  /** aperture height share in mm; undefined = auto */
  h?: number;
}
export interface Column {
  /** aperture width in mm; undefined = auto */
  w?: number;
  cells: Cell[];
}
export interface Layout {
  columns: Column[];
  /** full-width top section (transom) above all columns; height in mm */
  transom?: { h: number; open: OpenType; /** optional split of the top section into several parts (keys T1, T2, …) */ parts?: { w?: number; open: OpenType }[] };
}

export type Scope = 'window' | 'cell' | 'sash' | 'fixed' | 'mullionV' | 'mullionH';

export interface RecipeLine {
  id: string;
  label: string;
  scope: Scope;
  profileId: string;
  kind: 'bar' | 'meter';
  lengthFormula: string;
  qtyFormula: string;
  enabled: boolean;
}

export type AccMatch = 'window' | 'any-sash' | 'turn' | 'tilt-turn' | 'tilt' | 'slide' | 'fold' | 'door' | 'fixed';

export interface AccLine {
  id: string;
  label: string;
  accessoryId: string;
  match: AccMatch;
  qtyFormula: string;
  enabled: boolean;
}

export interface GlassFormulas {
  fixedW: string;
  fixedH: string;
  sashW: string;
  sashH: string;
}

export interface System {
  id: string;
  name: string;
  material: Material;
  /** group shown in the system picker, e.g. 'Alumil' */
  group?: string;
  mode?: SystemMode;
  /** glass pre-selected when this system is chosen */
  defaultGlassId?: string;
  /** exterior door systems: a decorative panel design can be chosen */
  panels?: boolean;
  params: Record<string, number>;
  glassFormulas: GlassFormulas;
  recipe: RecipeLine[];
  accRecipe: AccLine[];
  verified: boolean;
  notes: string;
}

export interface Profile {
  id: string;
  name: string;
  code: string;
  systemId: string;
  category: string;
  purchasePerM: number;
  sellPerM: number;
  barLength: number;
  customBarLength?: number;
  kerf: number;
  cutAllowance: number;
  wastePct: number;
  formulaNote: string;
  stock: number;
  supplier: string;
  notes: string;
}

export interface GlassType {
  id: string;
  name: string;
  composition: string;
  kind: string;
  thickness: number;
  supplier: string;
  purchasePerM2: number;
  sellPerM2: number;
  minArea: number;
  notes: string;
}

export interface Accessory {
  id: string;
  name: string;
  unit: string;
  purchase: number;
  sell: number;
  stock: number;
  supplier: string;
  notes: string;
}

export interface LaborRate {
  id: string;
  name: string;
  unit: 'm2' | 'window' | 'ml';
  rate: number;
  defaultOn: boolean;
}

export interface ProfileCategory {
  key: string;
  label: string;
  group: 'profile' | 'reinforcement' | 'gasket';
}

export interface ColorDef {
  name: string;
  hex: string;
}

export interface Client {
  id?: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export const PROJECT_STATUSES = ['Ofertë', 'Aktiv', 'Përfunduar', 'Anuluar'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  id?: number;
  name: string;
  clientId?: number;
  clientName: string;
  phone: string;
  email: string;
  address: string;
  date: string;
  notes: string;
  status: ProjectStatus;
  createdAt: number;
}

export type PriceMethod = 'm2' | 'ml' | 'unit' | 'manual' | 'sellList' | 'margin';
export const PRICE_METHOD_LABELS: Record<PriceMethod, string> = {
  m2: 'Çmim për m²',
  ml: 'Çmim për metër linear (perimetër)',
  unit: 'Çmim fiks për copë',
  manual: 'Çmim total manual',
  sellList: 'Nga çmimet e shitjes së materialeve',
  margin: 'Kosto + marzh %'
};

export interface Pricing {
  method: PriceMethod;
  unitPrice: number;
  manualTotal: number;
  marginPct: number;
}

export interface ExtraCost {
  label: string;
  cost: number;
  price: number;
}
export interface ExtraPiece {
  profileId: string;
  length: number;
  qty: number;
  label: string;
}

/** Roller shutter box above the window (roletë rrotulluese) */
export type ShutterKind = 'alu' | 'plastic' | 'thermal' | 'persian';
export const SHUTTER_KINDS: ShutterKind[] = ['alu', 'plastic', 'thermal', 'persian'];
export const SHUTTER_KIND_LABELS: Record<ShutterKind, string> = {
  alu: 'Grilë me litar alumini',
  plastic: 'Grilë me litar plastike',
  thermal: 'Grilë me litar termike',
  persian: 'Persiane'
};
/** Quotation item made only of a shutter (no window frame / glass) */
export const SHUTTER_ONLY_ID = 'shutter-only';

export interface ShutterDef {
  /** type of shutter; undefined = generic roller shutter (base rates) */
  kind?: ShutterKind;
  /** shutter-only item: no window is drawn */
  only?: boolean;
  enabled: boolean;
  /** height of the shutter box in mm (sits above the window) */
  boxH: number;
  motor: boolean;
}
/** Height taken from the window by the shutter box (the entered height includes the box). */
export const boxDeduct = (sh?: ShutterDef): number => (sh && sh.enabled && !sh.only && sh.kind !== 'persian' && sh.boxH > 0 ? sh.boxH : 0);
export const DEFAULT_SHUTTER: ShutterDef = { enabled: true, boxH: 250, motor: true };

/** Prices for the shutter / net add-ons (owner fills in; 0 by default) */
export interface ShutterRates {
  costM2: number;
  sellM2: number;
  motorCost: number;
  motorSell: number;
  minArea: number;
  netCostM2: number;
  netSellM2: number;
  /** own prices per shutter type (override the base rates when set) */
  kinds?: Partial<Record<ShutterKind, { costM2: number; sellM2: number; motorCost: number; motorSell: number }>>;
}
export const DEFAULT_SHUTTER_RATES: ShutterRates = { costM2: 0, sellM2: 0, motorCost: 0, motorSell: 0, minArea: 0, netCostM2: 0, netSellM2: 0 };

/** A cell filled with a solid panel (mbushje) instead of glass; colour = frame colour unless set */
export interface CellFill { color?: string }
/** Trim strips (fashatura) around the window on the chosen sides */
export interface TrimDef { top: boolean; bottom: boolean; left: boolean; right: boolean; w: number }
export const DEFAULT_TRIM: TrimDef = { top: true, bottom: false, left: true, right: true, w: 60 };
export interface InfillRates { costM2: number; sellM2: number }
export interface TrimRates { costM: number; sellM: number }
export const DEFAULT_INFILL_RATES: InfillRates = { costM2: 0, sellM2: 0 };
export const DEFAULT_TRIM_RATES: TrimRates = { costM: 0, sellM: 0 };

/** Selected door panel design (from the Altech catalogue) */
export interface PanelChoice { code: string; file: string; series: 'aluminium' | 'traditional' | 'inox'; combo: boolean }
/** Price of a panel design per series, per door leaf (owner fills in) */
export type PanelRates = Record<'aluminium' | 'traditional' | 'inox', { cost: number; sell: number }>;
export const DEFAULT_PANEL_RATES: PanelRates = {
  aluminium: { cost: 0, sell: 0 }, traditional: { cost: 0, sell: 0 }, inox: { cost: 0, sell: 0 }
};

export interface AddonRow {
  /** shutter rows are priced on their own quotation line */
  tag?: 'shutter' | 'motor';
  label: string;
  qty: number;
  unit: string;
  cost: number; // per unit of window
  sell: number;
}

export interface WindowItem {
  id?: number;
  projectId: number;
  /** door handle drawing: size in % (default 100), height above the bottom in mm (default 1000) */
  handle?: { size?: number; height?: number };
  /** joined with another item of the project (flamur: door + attached window); side = position in the joint figure */
  join?: { id: string; side: 'left' | 'right' };
  name: string;
  kind: string;
  width: number;
  height: number;
  qty: number;
  systemId: string;
  glassId: string;
  cellGlass: Record<string, string>;
  color: string;
  layout: Layout;
  shape?: ShapeDef;
  /** roller shutter above the window */
  shutter?: ShutterDef;
  /** insect screens (rrjeta) per cell key, e.g. { '1-1': true } */
  nets?: Record<string, boolean>;
  /** decorative panel of an exterior door */
  panel?: PanelChoice;
  /** cells filled with a solid panel instead of glass, by cell key */
  fills?: Record<string, CellFill>;
  /** trim strips (fashatura) */
  trims?: TrimDef;
  pricing: Pricing;
  laborIds: string[];
  extras: ExtraCost[];
  lineOff: Record<string, boolean>;
  extraPieces: ExtraPiece[];
  accQty: Record<string, number>;
  notes: string;
  order: number;
}

export interface Template {
  id?: number;
  name: string;
  layout: Layout;
}

/* ---------- Calculation results ---------- */
export interface PieceRow {
  lineId: string;
  profileId: string;
  label: string;
  length: number;
  qty: number;
  cell?: string;
  manual?: boolean;
}
export interface MeterRow {
  lineId: string;
  profileId: string;
  label: string;
  meters: number;
}
export interface ProfileUse {
  profileId: string;
  name: string;
  category: string;
  group: 'profile' | 'reinforcement' | 'gasket';
  mm: number;
  meters: number;
  pieces: number;
  cost: number;
  sell: number;
}
export interface GlassRow {
  cell: string;
  open: OpenType;
  glassId: string;
  glassName: string;
  composition: string;
  thickness: number;
  w: number;
  h: number;
  area: number;
  billedArea: number;
  qty: number;
  cost: number;
  sell: number;
}
export interface AccRow {
  accessoryId: string;
  name: string;
  unit: string;
  autoQty: number;
  qty: number;
  manual: boolean;
  cost: number;
  sell: number;
}
export interface CostBreakdown {
  profiles: number;
  reinforcement: number;
  glass: number;
  accessories: number;
  gaskets: number;
  labor: number;
  other: number;
  material: number;
  total: number;
}
export interface Calc {
  qty: number;
  area: number; // m2 per unit
  perimeter: number; // ml per unit
  errors: string[];
  warnings: string[];
  pieces: PieceRow[];
  meters: MeterRow[];
  profileUse: ProfileUse[];
  glass: GlassRow[];
  accessories: AccRow[];
  addons?: AddonRow[];
  costs: CostBreakdown; // totals for qty
  materialSell: number; // totals for qty (profiles+glass+accessories at sell prices)
  extrasPrice: number;
  price: number; // total selling price for qty
  profit: number;
  marginPct: number;
  profitPerM2: number;
  profitPerUnit: number;
}
