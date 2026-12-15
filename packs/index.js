// Register över paket. Lägg till ditt paket här (se CONTRIBUTING.md).
import orientering from "./orientering/index.js";

export const PACKS = [orientering];

export function getPack(id) {
  return PACKS.find(p => p.id === id) || null;
}
