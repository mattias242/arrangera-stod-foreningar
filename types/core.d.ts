// Typer för kärnan (core/core.js). Håll i takt med koden.

export type Phase = "f" | "u" | "e";
export type Rule =
  | ((ev: Event) => boolean)
  | {
      param?: string; is?: unknown; not?: unknown; in?: unknown[];
      gte?: number; gt?: number; lte?: number; lt?: number;
      kind?: string | string[]; all?: Rule[]; any?: Rule[]; none?: Rule[];
    };

export interface Event {
  id?: string; name: string; pack: string; kind: string; org?: string; orgType?: string | null;
  date: string; place?: string; params: Record<string, unknown>; skipRoles?: string[]; addRoles?: string[]; created?: number;
}
export interface Role { id: string; name: string; desc?: string; kind?: string | string[]; when?: Rule; suggested?: boolean }
export interface Task {
  ph: Phase; days: number; text: string; req?: boolean; assumption?: boolean; src?: string; srcName?: string; srcRef?: string; srcVersion?: string;
  kind?: string | string[]; if?: Rule; retired?: boolean;
}
export interface ResolvedTask extends Task { id: string; role: string; due: string | null }
export interface Param { id: string; label: string; type: "number" | "select" | "bool" | "text"; options?: Array<{ id: string; name: string } | string>; default?: unknown }
export interface DocumentDef { id: string; name: string; to?: string | Array<{ when?: Rule; text: string }> | ((ev: Event) => string); template?: string; build?: (ctx: any) => string }
export interface Pack {
  id: string; name: string; description?: string; words?: Record<string, string>;
  orgTypes?: Array<{ id: string; name: string }>; orgs?: Array<{ name: string; type: string | null }>;
  params?: Param[]; kinds: Array<{ id: string; name: string; src?: string; srcName?: string; srcRef?: string; srcVersion?: string }>;
  roles: Role[]; tasks: Record<string, Task[]>;
  logKinds?: Array<{ id: string; name: string; rep: string }>; quick?: string[];
  documents?: DocumentDef[]; aarQuestions?: Array<{ id: string; label: string }> | null;
}
export interface Check { done?: boolean; na?: boolean; by?: string; role?: string; at?: number; note?: string }
export interface Person { name: string; roles: string[]; at?: number }
export interface Message { id: string; to: string; text: string; urgent?: boolean; ask?: boolean; closed?: Tally | null; fromName?: string; fromRole?: string; fromKey?: string; at?: number }
export interface Answer { msg: string; key: string; name?: string; answer: "ja" | "nej"; at?: number }
export interface Tally { ja: number; nej: number; total: number; missing?: string[]; done?: boolean; frozen?: boolean; at?: number }
export interface Sum { total: number; done: number; pct: number }
export interface Readiness extends Sum {
  byPhase: Record<Phase, Sum>; byRole: Record<string, Sum>; overdue: ResolvedTask[]; upcoming: ResolvedTask[]; daysLeft: number | null;
}

export const PHASES: Array<{ id: Phase; name: string }>;
export const DEFAULT_WORDS: Record<string, string>;
export const DEFAULT_AAR_QUESTIONS: Array<{ id: string; label: string }>;

export function parseDate(iso: string): number;
export function formatDate(ms: number): string;
export function dueDate(eventDate: string, days: number): string | null;
export function daysLeft(eventDate: string, today: string): number | null;
export function word(pack: Pack, key: string): string;

export function ruleErrors(rule: Rule | undefined): string[];
export function evalRule(rule: Rule | undefined, ev: Event): boolean;
export function rolesForKind(pack: Pack, ev: Event): Role[];
export function suggestedRoles(pack: Pack, ev: Event): Role[];
export function activeRoles(pack: Pack, ev: Event): Role[];

export function taskId(roleId: string, index: number): string;
export function taskApplies(task: Task, ev: Event): boolean;
export function tasksForRole(pack: Pack, ev: Event, roleId: string): ResolvedTask[];
export function allTasks(pack: Pack, ev: Event): ResolvedTask[];
export function taskStatus(check?: Check): "open" | "done" | "na";
export function readiness(pack: Pack, ev: Event, checks: Record<string, Check>, today: string): Readiness;

export function recipients(msg: Message, people: Record<string, Person>): Array<Person & { key: string }>;
export function isForMe(msg: Message, me: { key: string; roles: string[] }): boolean;
export function unreadCount(msgs: Message[], me: { key: string; roles: string[] }, lastRead: number): number;
export interface PushNotification { title: string; body: string; url: string; tag: string; urgent: boolean }
export function notificationFor(msg: Message, ev?: { id?: string; name?: string }): PushNotification;
export type PushState = "ingen-server" | "stods-inte" | "installera" | "nekad" | "kan-slas-pa";
export function pushState(env: { serverKey?: string | null; isIOS?: boolean; standalone?: boolean; serviceWorker?: boolean; pushManager?: boolean; permission?: string }): PushState;
export function tallyAnswers(msg: Message, answers: Answer[], people: Record<string, Person>): Tally;
export function freezeResult(tally: Tally, at: number): Tally;

export function summarizeAar(aars: Record<string, any>): {
  n: number; avg: number | null; dist: number[];
  keep: Array<{ name: string; role: string; text: string }>; improve: Array<{ name: string; role: string; text: string }>;
};

export function normalizeName(s: string): string;
export function orgSuggestions(pack: Pack, pastEvents: Event[], input: string): Array<{ name: string; type: string | null }>;
export function resolveOrg(pack: Pack, pastEvents: Event[], input: string): { name: string; type: string | null; known: boolean };

export function logByReport(pack: Pack, log: any[]): Record<string, any[]>;
export function mdEscape(s: unknown): string;
export function renderTemplate(tpl: string, view: unknown): string;
export function resolveTo(to: DocumentDef["to"], ev: Event): string;
export const SHELL_DOCUMENTS: DocumentDef[];
export function documentsFor(pack: Pack): DocumentDef[];
export function buildDocument(pack: Pack, docId: string, ctx: {
  ev: Event; checks?: Record<string, Check>; log?: any[]; aar?: Record<string, any>; people?: Record<string, Person>; msgs?: Message[];
}): { id: string; name: string; to: string; markdown: string };

export const PATH_PATTERN: string;
export function validPath(path: string): boolean;
export function newId(rand?: () => number): string;
export function validatePack(pack: Pack): string[];
export function defaultParams(pack: Pack): Record<string, unknown>;
export function coerceParams(pack: Pack, raw: Record<string, unknown>): Record<string, unknown>;
