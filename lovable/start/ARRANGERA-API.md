# Kärnan i korthet (src/arrangera)

Färdig kärna från arrangera-stod-foreningar (MPL 2.0). Ändra inte filerna; förbättringar delas
tillbaka till skalet. Importera med relativa sökvägar, t.ex. `./arrangera/core/core.js`.

## core/core.js
- `PHASES` – faserna f (före), u (under), e (efter) med namn.
- `allTasks(pack, ev)` – uppgifterna för arrangemanget: `{ id, role, ph, due, text, req, assumption, src, srcName }`.
- `activeRoles(pack, ev)`, `rolesForKind(pack, ev)`, `tasksForRole(pack, ev, roleId)`.
- `taskStatus(check)` – "open" | "done" | "na".
- `readiness(pack, ev, checks, todayIso)` – `{ pct, done, total, byPhase, byRole, overdue, upcoming }`.
- Meddelanden: `isForMe(msg, me)`, `unreadCount(msgs, me, lastRead)`, `tallyAnswers(msg, answers, people)`, `freezeResult(tally, now)`.
- `summarizeAar(aar)`, `documentsFor(pack)`, `buildDocument(pack, docId, data)` (ger Markdown).
- `defaultParams(pack)`, `coerceParams(pack, raw)`, `newId()`, `daysLeft(dateIso, todayIso)`.

## core/theme.js
- `resolveTheme({ name, logo, colors, fonts, radius })` → `{ theme, errors }`.
- `themeVars(theme)` → CSS-variabler (`--brand`, `--brand-deep`, `--accent`, `--card`, `--danger`, `--ok`, `--bg`, `--ink`, `--muted`, `--line`, `--font-body`, `--font-heading`, `--radius`).

## store/store.js
- `createStore({ backend, transport })` → `{ get, put, del, list, sync, subscribe, pending }`.
- `localStorageBackend(localStorage, namn)`, `keyFromUrl(url)`, `newRoomKey()`, `inviteLink(url, key)`.
- `supabaseTransport({ client, key })` – synk via Lovable Cloud eller eget Supabase (kör `klubbrum.sql` först).

## Datamodell (sökvägar i lagret)
- `events/{id}` – `{ name, pack, kind, date, place, org, params, skipRoles, addRoles }`
- `events/{id}/checks/{taskId}` – `{ done, na, note, by, role, at }`
- `events/{id}/people/{personKey}` – `{ name, roles }`
- `events/{id}/msgs/{id}` – `{ to, text, urgent, ask, closed, fromName, fromRole, fromKey, at }`
- `events/{id}/answers/{msgId}-{personKey}` – `{ msg, key, name, answer, at }`
- `events/{id}/log/{id}`, `events/{id}/aar/{personKey}`

## packs
- `packs/orientering/pack.js`, `packs/allman/pack.js`, `packs/index.js` (`PACKS`, `getPack(id)`).
