import type { Pack } from "./core.js";
import type { Register } from "./sources.js";
/** `opt.registers` (källregistret) och `opt.date` behövs för källor som hänvisar med <förbund>/<dokument>. */
export function packFromYaml(text: string, opt?: { registers?: Register[]; date?: string }): { pack: Pack | null; errors: string[] };
export function packToModule(pack: Pack, from: string): string;
