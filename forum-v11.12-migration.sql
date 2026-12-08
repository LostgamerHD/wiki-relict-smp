ALTER TABLE likes ADD COLUMN vote INTEGER NOT NULL DEFAULT 1 CHECK(vote IN (-1,1));
CREATE INDEX IF NOT EXISTS likes_thread_vote ON likes(tid,vote);
