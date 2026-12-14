// Ashwath's drivetrain, drawn from the team's CAD (assets/cad/Drivetrain assembly step (1).STEP).
// The motors are AGNI 119R (the CAD names them "Agni 95R" by mistake).
// Line work in public/blueprint/drive-{side|top}-{piece}.svg, placed on the Blueprint sheet in mm.
// side/top: [x, y, w, h] of each file on the sheet; c: the piece's centre in car mm (X, Y, Z).
// Generated; the alternate 50-tooth sprocket and the internal bearings in the assembly are left out.

export type DrivePiece = { id: string; name: string; c: [number, number, number]; side: [number, number, number, number]; top: [number, number, number, number] };

export const drivePieces: DrivePiece[] = [
  { id: "motor-a", name: "AGNI 119R motor", c: [1502.9, -97.2, 270.0], side: [2299.9, 1227.1, 206.0, 206.2], top: [2299.9, 2037.5, 206.0, 190.5] },
  { id: "motor-b", name: "AGNI 119R motor", c: [1502.9, 97.2, 270.0], side: [2299.9, 1227.1, 206.0, 205.8], top: [2299.9, 2232.0, 206.0, 190.5] },
  { id: "mount-a", name: "Differential support", c: [1791.7, 27.6, 328.6], side: [2558.9, 1143.4, 265.7, 256.1], top: [2558.9, 2245.6, 265.7, 24.0] },
  { id: "mount-b", name: "Differential support", c: [1791.8, -96.2, 328.6], side: [2558.9, 1143.4, 265.7, 256.0], top: [2558.9, 2121.8, 265.7, 24.0] },
  { id: "casing-1", name: "Differential casing", c: [1730.0, -61.0, 270.0], side: [2569.7, 1269.9, 120.6, 120.3], top: [2569.7, 2119.8, 120.6, 98.3] },
  { id: "casing-2", name: "Differential casing", c: [1730.0, 15.5, 270.0], side: [2569.7, 1269.7, 120.6, 120.6], top: [2569.7, 2219.5, 120.6, 52.1] },
  { id: "diff", name: "Differential", c: [1730.0, -34.3, 270.0], side: [2569.7, 1269.8, 120.6, 120.4], top: [2569.7, 2134.6, 120.6, 122.2] },
  { id: "adapter-a", name: "Axle adapter", c: [1730.0, -87.6, 270.0], side: [2610.9, 1310.5, 38.2, 38.9], top: [2610.9, 2093.6, 38.2, 97.5] },
  { id: "adapter-b", name: "Axle adapter", c: [1730.0, 19.0, 270.0], side: [2610.5, 1310.8, 39.0, 38.3], top: [2610.5, 2200.3, 39.0, 97.5] },
  { id: "sprocket75", name: "Driven sprocket, 75 teeth", c: [1730.0, 0.0, 270.0], side: [2474.9, 1189.1, 309.5, 281.8], top: [2472.6, 2224.5, 314.7, 11.0] },
  { id: "sprocket15", name: "Drive sprocket, 15 teeth", c: [1502.8, 0.0, 269.7], side: [2373.3, 1312.1, 64.2, 35.9], top: [2366.8, 2194.0, 72.1, 72.0] },
  { id: "chain", name: "Roller chain", c: [1677.0, -0.0, 270.1], side: [2366.6, 1171.3, 423.0, 318.1], top: [2364.4, 2219.7, 425.2, 20.6] },
];

// Chain pitch line (12.7 mm pitch) round both sprockets, in sheet mm, for the running-chain overlay
export const chainPath = "M2549.0 1201.8 L2386.5 1304.5 A30.5 30.5 0 0 0 2386.6 1356.2 L2549.3 1458.4 A151.6 151.6 0 1 0 2549.0 1201.8 Z";
export const chainLength = 1093.0;
export const sprocketCentres = { big: [2630.0, 1330.0], small: [2402.8, 1330.3] } as const;
export const finalDrive = 75 / 15;
