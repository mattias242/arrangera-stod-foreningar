// Datalagret från skalet: lokalt först. Synk (Lovable Cloud eller eget Supabase) läggs till i ett senare steg.
import { useEffect, useState } from "react";
import { createStore, localStorageBackend } from "./arrangera/store/store.js";

export const store = createStore({ backend: localStorageBackend(window.localStorage, "arrangera.local") });

/** Ritar om komponenten när något i lagret ändras. */
export function useStore() {
  const [, setTick] = useState(0);
  useEffect(() => store.subscribe(() => setTick(t => t + 1)), []);
  return store;
}
