import { pgTable, uuid, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  clerkOrgId: text("clerk_org_id"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  siemType: text("siem_type").notNull().default("wazuh"),
  createdAt: timestamp("created_at", { withTimezone: true }),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  email: text("email").notNull(),
  name: text("name"),
  role: text("role").notNull().default("admin"),
  clerkUserId: text("clerk_user_id"),
});
