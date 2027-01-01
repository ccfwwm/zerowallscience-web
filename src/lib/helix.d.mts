type Factory = (w: number, h: number) => HTMLCanvasElement;
export interface Materials {
  palette: string[];
  materials: HTMLCanvasElement[];
}
export function makeMaterials(create: Factory): Materials;
export function makeHelix(create: Factory, materials?: Materials):
  (ctx: CanvasRenderingContext2D, t?: number, tilt?: number, alpha?: number) => void;
