// Register över paket. Lägg till ditt paket här (se CONTRIBUTING.md).
import orientering from "./orientering/pack.js";
import allman from "./allman/pack.js";

export const PACKS = [orientering, allman];

export function getPack(id) {
  return PACKS.find(p => p.id === id) || null;
}
