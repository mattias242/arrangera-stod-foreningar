// Register över paket. Lägg till ditt paket här (se CONTRIBUTING.md).
import orientering from "./orientering/index.js";
import allman from "./allman/index.js";

export const PACKS = [orientering, allman];

export function getPack(id) {
  return PACKS.find(p => p.id === id) || null;
}
