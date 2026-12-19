-- Additive, safe to run again. Execute in your existing relict-forum D1 console.
CREATE TABLE IF NOT EXISTS applications (
 id INTEGER PRIMARY KEY AUTOINCREMENT, mc_name TEXT NOT NULL, timezone TEXT NOT NULL,
 activity TEXT NOT NULL, method TEXT NOT NULL, contact TEXT NOT NULL,
 social TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS chat_rooms (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
 visibility TEXT NOT NULL CHECK(visibility IN ('public','private')), owner INTEGER NOT NULL,
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS chat_room_members (
 room_id INTEGER NOT NULL, uid INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('invited','active')), PRIMARY KEY(room_id,uid)
);
CREATE TABLE IF NOT EXISTS chat_room_messages (
 id INTEGER PRIMARY KEY AUTOINCREMENT, room_id INTEGER NOT NULL, uid INTEGER NOT NULL,
 body TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS room_messages_lookup ON chat_room_messages(room_id,id);
CREATE INDEX IF NOT EXISTS room_members_lookup ON chat_room_members(uid,state);
CREATE TABLE IF NOT EXISTS alliance_styles (
 aid INTEGER PRIMARY KEY, color TEXT NOT NULL DEFAULT '#d6b66e'
);
CREATE INDEX IF NOT EXISTS dm_conversations ON messages(sender,recipient,id);
CREATE TABLE IF NOT EXISTS comment_links (
 reply_id INTEGER PRIMARY KEY REFERENCES replies(id) ON DELETE CASCADE,
 parent_id INTEGER NOT NULL REFERENCES replies(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS comment_parent ON comment_links(parent_id);
CREATE INDEX IF NOT EXISTS image_messages ON messages(image);
CREATE INDEX IF NOT EXISTS image_threads ON threads(image);
CREATE INDEX IF NOT EXISTS image_replies ON replies(image);
