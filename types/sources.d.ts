import type { Pack } from "./core.js";

export type DocKind = "regler" | "anvisning" | "handbok" | "mall" | "stöd" | "api";
export interface SourceVersion { version: string; from: string; url: string; checked?: string; note?: string }
export interface SourceDoc { id: string; title: string; kind: DocKind; page: string | null; note?: string; versions: SourceVersion[] }
/** Ett förbunds del av källregistret (kallor/<id>.yaml). */
export interface Register {
  id: string; name: string; short?: string; site: string | null; sports: string[];
  /** Idrotternas namn i RF:s förteckning. */ rfSports?: string[];
  /** Saknas = inventerat. */ status?: "ej inventerat"; note?: string; docs: SourceDoc[];
}
/** kallor/index.json */
export interface RegisterIndex { format: "arrangera-kallregister/1"; description: string; federations: Register[] }

export interface ResolvedSource {
  ref: string; url: string; name: string; version: string; from: string; page: string | null; kind: DocKind; federation: string;
}
export interface OutdatedSource { role: string; text: string; ref: string; built: string | null; current: string; url: string; page: string | null }

export const DOC_KINDS: DocKind[];
export const REGISTER_STATUS: Array<"ej inventerat">;
export function currentVersion(doc: SourceDoc, date?: string): SourceVersion | null;
export function validateRegister(r: Register): string[];
export function resolveSource(ref: string, registers: Register[], date?: string): ResolvedSource | { ref: string; error: string };
export function outdatedSources(pack: Pack, registers: Register[], date?: string): OutdatedSource[];
