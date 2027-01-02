export type VizValues = Record<string, string>;
export interface VisualizerDef { id: string; name: string; category: string; blurb: string; sample: VizValues; fields: [string, string][] }
export interface ExternalVisualizer { id: string; name: string; category: string; blurb: string; url: string; embed: string | null; custom?: boolean }
export interface VizSettings { hidden: string[]; hiddenExternal: string[]; overrides: Record<string, VizValues>; customExternal: ExternalVisualizer[]; order: string[] }
export const CHART_TYPES: string[];
export const ALGORITHMS: string[];
export const VIZ_CATEGORIES: string[];
export const VISUALIZERS: VisualizerDef[];
export const EXTERNAL_VISUALIZERS: ExternalVisualizer[];
export const esc: (s: unknown) => string;
export function parsePairs(data: unknown): { label: string; value: number }[];
export function parseNumbers(data: unknown): number[];
export function parseGraph(nodes: unknown, edges: unknown): { names: string[]; links: { a: string; b: string; directed: boolean }[] };
export function parseHeatmap(data: unknown): { label: string; cells: number[] }[];
export interface VizTreeNode { name: string; children: VizTreeNode[] }
export function parseTree(data: unknown): { children: Map<string, string[]>; roots: string[]; tree: VizTreeNode[] };
export function parseCompare(data: unknown): { label: string; left: number; right: number }[];
export function evalExpr(expr: unknown, x: number): number;
export function canonicalAlgorithm(v?: string | VizValues): string;
export function treeToLines(data: unknown): string;
export function sortSteps(values: number[], algorithm?: string, target?: string | number): { arr: number[]; hi: number[] }[];
export const algorithmSteps: typeof sortSteps;
export function plotRange(v?: VizValues): [number, number];
export function snippetFor(id: string, v?: VizValues): string;
export function externalSnippet(item: ExternalVisualizer): string;
export function validExternalUrl(url: unknown): string | null;
export function normalizeVizSettings(raw: unknown): VizSettings;
export function orderedVisualizers(settings?: VizSettings | null): VisualizerDef[];
export function valuesFor(def: VisualizerDef, settings?: VizSettings | null): VizValues;
export function allExternal(settings?: VizSettings | null): ExternalVisualizer[];
export function matchesQuery(haystack: unknown, query: unknown): boolean;
export function filterVisualizers(query: string, category: string): VisualizerDef[];
export function searchExternal(list: ExternalVisualizer[], query: string, category?: string): ExternalVisualizer[];
export function renderSvg(id: string, v?: VizValues, stepIndex?: number): string;
export function dataSummary(id: string, v?: VizValues): string;
