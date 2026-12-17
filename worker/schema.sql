-- Klubbrum: rummet identifieras av SHA-256 av den hemliga nyckeln, så att nyckeln aldrig lagras.
CREATE TABLE IF NOT EXISTS rooms (
  room TEXT PRIMARY KEY,
  seq INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS docs (
  room TEXT NOT NULL,
  path TEXT NOT NULL,
  data TEXT,
  deleted INTEGER NOT NULL DEFAULT 0,
  seq INTEGER NOT NULL,
  PRIMARY KEY (room, path)
);
CREATE INDEX IF NOT EXISTS docs_room_seq ON docs (room, seq);
-- Webbnotiser: en rad per enhet (prenumeration) i rummet. person = funktionärens nyckel i people-dokumenten.
CREATE TABLE IF NOT EXISTS push_subs (
  room TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  person TEXT NOT NULL,
  sub TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (room, endpoint)
);
-- Administratör per rum: SHA-256 av adminnyckeln. Krävs för att ändra klubbinfo (sökvägen club).
CREATE TABLE IF NOT EXISTS admins (
  room TEXT PRIMARY KEY,
  admin TEXT NOT NULL
);
