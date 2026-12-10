import type { Calc, ColorDef, Project, WindowItem } from '../types';
import { calcWindow, CalcCtx } from '../engine/calc';
import { SHUTTER_KIND_LABELS } from '../types';

export const QUOTE_STATUSES = ['Draft', 'Lëshuar', 'Pranuar', 'Refuzuar'] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export interface QItem {
  win: WindowItem;
  sysId: string;
  sysName: string;
  sysMaterial: 'pvc' | 'alu';
  params: Record<string, number>;
  colorName: string;
  colorHex: string;
  glassLabels: Record<string, string>;
  calc: Calc;
  desc: string;
  /** separate line (motor, or shutter priced on its own) of an item: no drawing, not counted as a unit / area */
  motorLine?: boolean;
  /** title of such a separate line */
  lineTitle?: string;
  /** line total (editable while Draft). Initialised from calc.price */
  price: number;
}

export interface QuotationRec {
  id?: number;
  number: string;
  projectId: number;
  projectName: string;
  client: { name: string; phone: string; email: string; address: string };
  status: QuoteStatus;
  date: string;
  validityDays: number;
  showPrices: boolean;
  showDrawings: boolean;
  notes: string;
  payment: string;
  discountPct: number;
  vatPct: number;
  business: { name: string; email: string; phone: string; instagram: string; nipt: string; address: string; signer: string };
  items: QItem[];
  createdAt: number;
  issuedAt?: number;
}

export function itemDescription(w: WindowItem, calc: Calc, sysName: string, colorName: string): string {
  const glasses = [...new Set(calc.glass.map((g) => g.composition || g.glassName))];
  if (w.shutter?.only && w.shutter.enabled) {
    const nm = w.shutter.kind ? SHUTTER_KIND_LABELS[w.shutter.kind] : 'Grilë';
    const motorRow = calc.addons?.find((a) => a.label.startsWith('Motor'));
    return [nm + (motorRow ? ' me motor' : w.shutter.kind === 'persian' ? '' : ' pa motor'), `ngjyra ${colorName}`].join(', ');
  }
  const parts = [`${w.kind || 'Dritare'}`, `sistemi ${sysName}`, `ngjyra ${colorName}`];
  if (glasses.length) parts.push(`qelq: ${glasses.join(' / ')}`);
  if (w.fills && Object.keys(w.fills).length) parts.push('me mbushje panel');
  if (w.trims && (w.trims.top || w.trims.bottom || w.trims.left || w.trims.right)) parts.push('me fashatura');
  if (w.panel) parts.push(`paneli ${w.panel.code}`);
  if (w.shutter?.enabled) parts.push(`me ${w.shutter.kind ? SHUTTER_KIND_LABELS[w.shutter.kind].toLowerCase() : 'roletë rrotulluese'}${w.shutter.motor ? ' me motor' : ''}`);
  if (w.nets && Object.values(w.nets).some(Boolean)) parts.push('me rrjetë');
  return parts.join(', ');
}

export function makeItems(windows: WindowItem[], ctx: CalcCtx, colors: ColorDef[]): QItem[] {
  return windows.flatMap((w): QItem[] => {
    const calc = calcWindow(w, ctx);
    const sys = ctx.systems.get(w.systemId);
    const col = colors.find((c) => c.name === w.color);
    const glassLabels: Record<string, string> = {};
    for (const g of calc.glass) glassLabels[g.cell] = `${g.w}×${g.h}`;
    const { id: _id, ...rest } = w;
    void _id;
    const item: QItem = {
      win: JSON.parse(JSON.stringify(rest)) as WindowItem,
      sysId: w.systemId,
      sysName: sys?.name ?? '?',
      sysMaterial: sys?.material ?? 'pvc',
      params: { ...(sys?.params ?? {}) },
      colorName: w.color,
      colorHex: col?.hex ?? '#f4f4f2',
      glassLabels,
      calc,
      desc: itemDescription(w, calc, sys?.name ?? '?', w.color),
      price: Math.round(calc.price)
    };
    const tagged = w.pricing.method !== 'manual' && w.shutter?.enabled
      ? (calc.addons ?? []).filter((a) => a.tag === 'motor' || (a.tag === 'shutter' && !w.shutter!.only))
      : [];
    if (!tagged.length) return [item];
    // shutter (and motor) go on their own quotation lines with their own price
    const q = calc.qty;
    const sumSell = tagged.reduce((t, a) => t + a.sell * q, 0);
    const sumCost = tagged.reduce((t, a) => t + a.cost * q, 0);
    const gridCalc: Calc = {
      ...calc,
      addons: calc.addons!.filter((a) => !tagged.includes(a)),
      costs: { ...calc.costs, other: calc.costs.other - sumCost, total: calc.costs.total - sumCost },
      price: calc.price - sumSell,
      profit: calc.price - sumSell - (calc.costs.total - sumCost)
    };
    const lines: QItem[] = tagged.map((row) => {
      const mSell = row.sell * q;
      const mCost = row.cost * q;
      const lw = JSON.parse(JSON.stringify(item.win)) as WindowItem;
      const title = row.tag === 'motor' ? 'Motor' : row.label.split(' (')[0];
      lw.name = title;
      const lc: Calc = {
        ...calc,
        area: 0, perimeter: 0, addons: [row],
        costs: { ...calc.costs, profiles: 0, reinforcement: 0, glass: 0, accessories: 0, gaskets: 0, labor: 0, material: 0, other: mCost, total: mCost },
        price: mSell, profit: mSell - mCost, materialSell: 0, extrasPrice: mSell, profitPerM2: 0, profitPerUnit: (mSell - mCost) / q
      };
      return { ...item, win: lw, calc: lc, motorLine: true, lineTitle: title, glassLabels: {}, desc: row.tag === 'motor' ? `Motor për ${item.desc.split(',')[0].toLowerCase()}` : row.label, price: Math.round(mSell) };
    });
    return [{ ...item, calc: gridCalc, price: Math.round(calc.price - sumSell) }, ...lines];
  });
}

export function snapshotQuotation(
  project: Project,
  windows: WindowItem[],
  ctx: CalcCtx,
  colors: ColorDef[],
  business: QuotationRec['business'],
  defaults: { validityDays: number; payment: string; notes: string; vatPct: number; showDrawings: boolean },
  number: string
): QuotationRec {
  return {
    number,
    projectId: project.id!,
    projectName: project.name,
    client: { name: project.clientName, phone: project.phone, email: project.email, address: project.address },
    status: 'Draft',
    date: new Date().toISOString().slice(0, 10),
    validityDays: defaults.validityDays,
    showPrices: true,
    showDrawings: defaults.showDrawings,
    notes: defaults.notes,
    payment: defaults.payment,
    discountPct: 0,
    vatPct: defaults.vatPct,
    business: { ...business },
    items: makeItems(windows, ctx, colors),
    createdAt: Date.now()
  };
}

export function nextNumber(existing: string[], date = new Date()): string {
  const y = date.getFullYear();
  const prefix = `GZ-${y}-`;
  let max = 0;
  for (const n of existing) {
    if (n.startsWith(prefix)) {
      const v = parseInt(n.slice(prefix.length), 10);
      if (!Number.isNaN(v)) max = Math.max(max, v);
    }
  }
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

export function quoteTotals(q: QuotationRec) {
  const subtotal = q.items.reduce((s, i) => s + (i.price || 0), 0);
  const discount = subtotal * ((q.discountPct || 0) / 100);
  const net = subtotal - discount;
  const vat = net * ((q.vatPct || 0) / 100);
  const grand = net + vat;
  const cost = q.items.reduce((s, i) => s + i.calc.costs.total, 0);
  const material = q.items.reduce((s, i) => s + i.calc.costs.material, 0);
  const units = q.items.reduce((s, i) => s + (i.motorLine ? 0 : i.win.qty), 0);
  const area = q.items.reduce((s, i) => s + i.calc.area * i.win.qty, 0);
  return { subtotal, discount, net, vat, grand, cost, material, units, area, profit: net - cost };
}
