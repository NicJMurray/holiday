import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable("atlas_profiles", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  revision: integer("revision").notNull().default(0),
  history: text("history").notNull().default("[]")
});

export const sessions = sqliteTable("atlas_sessions", {
  digest: text("digest").primaryKey(),
  owner: text("owner").notNull().references(()=>profiles.id,{onDelete:"cascade"}),
  expires: integer("expires").notNull()
}, table=>[index("atlas_owner").on(table.owner),index("atlas_expiry").on(table.expires)]);

export const limits = sqliteTable("atlas_limits", {
  key: text("key").primaryKey(),
  attempts: integer("attempts").notNull(),
  expires: integer("expires").notNull()
}, table=>[index("atlas_limit_expiry").on(table.expires)]);
