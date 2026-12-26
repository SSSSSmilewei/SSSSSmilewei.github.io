CREATE TABLE comments (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL, uid INTEGER NOT NULL, login TEXT NOT NULL,
  parent INTEGER REFERENCES comments(id), body TEXT NOT NULL, quote TEXT, start INTEGER,
  at INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX comments_slug ON comments (slug, at);
CREATE INDEX comments_uid ON comments (uid, at);
CREATE TABLE marks (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL, uid INTEGER NOT NULL, quote TEXT NOT NULL, start INTEGER NOT NULL,
  at INTEGER NOT NULL, UNIQUE (slug, uid, start, quote)
);
