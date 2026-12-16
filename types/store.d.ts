// Typer för datalagret (store/store.js och store/transports.js).
export interface SyncDoc { path: string; data: Record<string, unknown> | null; deleted: boolean; seq: number }
export interface Transport {
  put(path: string, data: Record<string, unknown>): Promise<unknown>;
  del(path: string): Promise<unknown>;
  pull(since: number): Promise<{ docs: SyncDoc[]; cursor: number; more: boolean }>;
}
export interface Backend { load(): any; save(state: any): void }
export interface Store {
  get<T = any>(path: string): T | undefined;
  put(path: string, data: Record<string, unknown>): void;
  del(path: string): void;
  list<T = any>(prefix: string): Array<T & { id: string }>;
  pending(): string[];
  sync(): Promise<{ ok: boolean; changed?: string[]; reason?: string }>;
  subscribe(fn: (paths: string[]) => void): () => void;
  readonly online: boolean;
}
export function memoryBackend(initial?: any): Backend;
export function localStorageBackend(storage: Storage, name?: string): Backend;
export function createStore(opts?: { backend?: Backend; transport?: Transport | null; key?: string; fetch?: typeof fetch; base?: string }): Store;
export function keyFromUrl(href: string): { key: string | null; me: string | null; cleanUrl: string };
export function homeScreenUrl(href: string, key: string, me?: string): string;
export function inviteLink(href: string, key: string): string;
export function newRoomKey(cryptoObj?: Crypto): string;
export function httpTransport(opts: { key: string; fetch?: typeof fetch; base?: string }): Transport;
export function supabaseTransport(opts: { client: { rpc(name: string, args: any): Promise<{ data: any; error: any }> }; key: string }): Transport;
export function supabaseRestClient(opts: { url: string; anonKey: string; fetch?: typeof fetch }): { rpc(name: string, args: any): Promise<{ data: any; error: any }> };
