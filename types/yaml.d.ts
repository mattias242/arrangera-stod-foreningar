import type { Pack } from "./core.js";
export function packFromYaml(text: string): { pack: Pack | null; errors: string[] };
export function packToModule(pack: Pack, from: string): string;
