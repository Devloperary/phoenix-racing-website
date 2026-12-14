// Generated from the team's TSAC CAD (assets/cad/Assem1.STEP) by the same line-work pipeline as the drivetrain.
// Units: mm in the box's own frame. plan: looking down, x = along the box (modules side by side), y = across it.
// end: looking along the box, x = across it, y = down. Line work: public/blueprint/tsac-<plan|end>-<id>.svg.
// The four modules share one end-view file (tsac-end-modules.svg), since they sit behind each other.
// 320 cylindrical 21700 cells in four modules of 80. Names are provisional (the team will confirm them).
export type TsacPiece = { id: string; name: string; plan: [number, number, number, number]; end?: [number, number, number, number] };

export const tsacPieces: TsacPiece[] = [
  { id: "box", name: "Accumulator casing", plan: [-116.8, -142.0, 598.0, 467.0], end: [-142.0, -250.4, 467.0, 313.0] },
  { id: "module-1", name: "Cell module 1", plan: [-90.8, -131.1, 139.4, 302.3] },
  { id: "module-2", name: "Cell module 2", plan: [32.6, -131.1, 107.8, 302.3] },
  { id: "module-3", name: "Cell module 3", plan: [224.0, -131.1, 109.8, 302.3] },
  { id: "module-4", name: "Cell module 4", plan: [317.8, -131.1, 137.4, 302.3] },
  { id: "bms", name: "Orion BMS 2", plan: [144.0, -83.6, 76.4, 185.9], end: [-83.6, -211.0, 185.9, 182.3] },
  { id: "connector", name: "HV connector and HVIL", plan: [-117.9, 210.0, 144.3, 108.5], end: [210.0, -273.2, 108.5, 149.6] },
  { id: "airs", name: "Contactors, 3 × EV200", plan: [-1.6, 179.3, 416.8, 71.2], end: [179.3, -176.4, 71.5, 229.0] },
  { id: "fuse", name: "HV fuse", plan: [76.4, 199.0, 50.0, 35.0], end: [199.0, -168.2, 35.0, 104.0] },
  { id: "precharge", name: "Precharge resistor", plan: [138.4, 188.2, 76.5, 45.8], end: [188.2, -171.9, 45.8, 188.4] },
  { id: "imd", name: "Insulation monitor, Bender IR155", plan: [58.8, 236.0, 145.0, 18.2], end: [236.0, -177.0, 18.2, 64.0] },
  { id: "pcb", name: "Accumulator PCB", plan: [233.8, 232.3, 127.5, 34.3], end: [232.3, -196.6, 34.3, 154.0] },
];
export const tsacModulesEnd: [number, number, number, number] = [-131.1, -232.3, 302.3, 289.4];
export const tsacCells = 320;

// Exploded plan (used by the blueprint detail and Inside Ashwath): how far each piece moves, in plan mm.
export const TSAC_APART: Record<string, [number, number]> = {
  box: [0, 0], "module-1": [-170, 0], "module-2": [-80, 0], "module-3": [80, 0], "module-4": [170, 0],
  bms: [0, -190], connector: [-140, 150], airs: [0, 130], fuse: [0, 210], precharge: [0, 210], imd: [0, 260], pcb: [0, 260],
};
// labels while apart: [piece, text, x, y] in plan mm, after the move
export const TSAC_LABELS: [string, string, number, number][] = [
  ["module-1", "4 cell modules, 80 cells each", -262, -160],
  ["bms", "Orion BMS 2", 232, -200],
  ["connector", "HV connector and HVIL", -262, 500],
  ["airs", "3 × EV200 contactors", 430, 352],
  ["fuse", "HV fuse", 60, 478],
  ["precharge", "Precharge resistor", 228, 432],
  ["imd", "Insulation monitor", 59, 543],
  ["pcb", "Accumulator PCB", 375, 518],
];
