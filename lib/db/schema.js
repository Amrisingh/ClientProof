import { pgTable, text, timestamp, uuid, boolean } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  clientName: text('client_name').notNull(),
  projectName: text('project_name').notNull(),
  clientEmail: text('client_email'),
  status: text('status').notNull().default('active'), // 'active' or 'completed'
  clientLink: text('client_link').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});