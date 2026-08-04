export interface LayoutPreset {
  id: string;
  label: string;
  columns: number[];
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  { id: "1col", label: "1 cột (banner)", columns: [100] },
  { id: "2col-equal", label: "2 cột đều", columns: [50, 50] },
  { id: "2col-30-70", label: "2 cột (30/70)", columns: [30, 70] },
  { id: "2col-70-30", label: "2 cột (70/30)", columns: [70, 30] },
  { id: "3col-equal", label: "3 cột đều", columns: [33, 33, 34] },
];
