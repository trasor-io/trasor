import { pgTable, text, serial, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  apiKey: text("api_key").unique(),
  earlyTester: boolean("early_tester").default(false).notNull(),
  trialExpirationDate: timestamp("trial_expiration_date"),
  stripeCustomerId: text("stripe_customer_id").unique(),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  plan: text("plan").default("free").notNull(), // free, starter, pro, scale, custom
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  agentId: text("agent_id").notNull(),
  action: text("action").notNull(),
  data: text("data"), // JSON string for additional data
  status: text("status"), // Optional status field: "success", "failure", etc.
  hash: text("hash").notNull(),
  previousHash: text("previous_hash"),
  verified: boolean("verified").default(true).notNull(),
  userId: integer("user_id").notNull().references(() => users.id),
}, (table) => ({
  userIdx: index("audit_logs_user_idx").on(table.userId),
}));

export const securityEvents = pgTable("security_events", {
  id: serial("id").primaryKey(),
  finding: text("finding").notNull(), // JSON serialized ThreatFinding
  agentId: text("agent_id").notNull(),
  auditId: integer("audit_id").notNull().references(() => auditLogs.id),
  sigVersion: text("sig_version").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  userId: integer("user_id").notNull().references(() => users.id),
  quarantined: boolean("quarantined").default(false).notNull(), // AI Antivirus soft quarantine flag
}, (table) => ({
  userIdx: index("security_events_user_idx").on(table.userId),
  agentIdx: index("security_events_agent_idx").on(table.agentId),
  auditIdx: index("security_events_audit_idx").on(table.auditId),
}));

export const securityAlerts = pgTable("security_alerts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  severity: integer("severity").notNull(), // 1=low, 2=medium, 3=high, 4=critical
  findingId: integer("finding_id").notNull().references(() => securityEvents.id),
  agentId: text("agent_id").notNull(),
  status: text("status").default("open").notNull(), // open, closed, acknowledged
  createdAt: timestamp("created_at").defaultNow().notNull(),
  userId: integer("user_id").notNull().references(() => users.id),
}, (table) => ({
  userIdx: index("security_alerts_user_idx").on(table.userId),
  agentIdx: index("security_alerts_agent_idx").on(table.agentId),
  findingIdx: index("security_alerts_finding_idx").on(table.findingId),
  statusIdx: index("security_alerts_status_idx").on(table.status),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  fullName: true,
  email: true,
  password: true,
}).extend({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).pick({
  agentId: true,
  action: true,
  data: true,
  status: true,
  userId: true,
}).extend({
  agentId: z.string().min(1, "Agent ID is required"),
  action: z.string().min(1, "Action is required"),
  data: z.union([z.string(), z.object({}).passthrough()]).optional().transform((val) => {
    // Convert objects to JSON strings for storage
    return typeof val === 'object' ? JSON.stringify(val) : val;
  }),
  status: z.string().optional(),
  userId: z.number().int().positive("User ID is required"),
  createIfNotExists: z.boolean().default(true).optional(), // Auto-register agents
});

export const earlyAccessRequests = pgTable("early_access_requests", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const magicLoginLinks = pgTable("magic_login_links", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const apiCalls = pgTable("api_calls", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  endpoint: text("endpoint").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  success: boolean("success").default(true).notNull(),
});

// A2A Protocol Tables
export const a2aMessages = pgTable("a2a_messages", {
  id: serial("id").primaryKey(),
  messageId: text("message_id").notNull().unique(),
  senderId: text("sender_id").notNull(),
  recipientId: text("recipient_id").notNull(),
  action: text("action").notNull(),
  payload: text("payload"), // JSON string
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  signature: text("signature").notNull(),
  hash: text("hash").notNull(),
  previousHash: text("previous_hash"),
  status: text("status").default("pending").notNull(), // pending, delivered, processed, failed
  userId: integer("user_id").notNull().references(() => users.id),
  verified: boolean("verified").default(true).notNull(),
  latency: integer("latency"), // in milliseconds
  metadata: text("metadata"), // JSON string for additional data
}, (table) => ({
  senderIdx: index("a2a_sender_idx").on(table.senderId),
  recipientIdx: index("a2a_recipient_idx").on(table.recipientId),
  userIdx: index("a2a_user_idx").on(table.userId),
  timestampIdx: index("a2a_timestamp_idx").on(table.timestamp),
}));

export const a2aPolicies = pgTable("a2a_policies", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  rules: text("rules").notNull(), // JSON string with policy rules
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userPolicyIdx: index("a2a_policy_user_idx").on(table.userId),
}));

export const a2aWorkflows = pgTable("a2a_workflows", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  config: text("config").notNull(), // JSON string with workflow configuration
  isActive: boolean("is_active").default(true).notNull(),
  totalMessages: integer("total_messages").default(0).notNull(),
  lastExecuted: timestamp("last_executed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userWorkflowIdx: index("a2a_workflow_user_idx").on(table.userId),
}));

// A2A Protocol types (added to existing types at the end)
export type A2AMessage = typeof a2aMessages.$inferSelect;
export type InsertA2AMessage = z.infer<typeof insertA2AMessageSchema>;
export type A2APolicy = typeof a2aPolicies.$inferSelect;
export type InsertA2APolicy = z.infer<typeof insertA2APolicySchema>;
export type A2AWorkflow = typeof a2aWorkflows.$inferSelect;
export type InsertA2AWorkflow = z.infer<typeof insertA2AWorkflowSchema>;

// A2A Message validation schema
export const insertA2AMessageSchema = createInsertSchema(a2aMessages).pick({
  senderId: true,
  recipientId: true,
  action: true,
  payload: true,
  metadata: true,
}).extend({
  senderId: z.string().min(1, "Sender ID is required"),
  recipientId: z.string().min(1, "Recipient ID is required"),
  action: z.string().min(1, "Action is required"),
  payload: z.string().optional(),
  metadata: z.string().optional(),
});

// A2A Policy validation schema
export const insertA2APolicySchema = createInsertSchema(a2aPolicies).pick({
  name: true,
  description: true,
  rules: true,
}).extend({
  name: z.string().min(1, "Policy name is required"),
  description: z.string().optional(),
  rules: z.string().min(1, "Policy rules are required"),
});

// A2A Workflow validation schema
export const insertA2AWorkflowSchema = createInsertSchema(a2aWorkflows).pick({
  name: true,
  description: true,
  config: true,
}).extend({
  name: z.string().min(1, "Workflow name is required"),
  description: z.string().optional(),
  config: z.string().min(1, "Workflow configuration is required"),
});

// RBAC Tables - defined before agents table to avoid circular reference
export const agentRoles = pgTable("agent_roles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id), // null for system roles
  name: text("name").notNull(),
  description: text("description"),
  permissions: text("permissions").notNull(), // JSON array of allowed actions
  isSystem: boolean("is_system").default(false).notNull(), // true for built-in roles
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userRoleIdx: index("agent_role_user_idx").on(table.userId),
  nameIdx: index("agent_role_name_idx").on(table.name),
}));

export const agents = pgTable("agents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(), // agentId/agentName
  displayName: text("display_name"), // Optional human-readable name
  metadata: text("metadata").default('{}').notNull(), // JSON string for additional data
  roleId: integer("role_id").references(() => agentRoles.id), // Reference to agent_roles
  enforcementMode: text("enforcement_mode").default("monitor_only").notNull(), // monitor_only, block_violations, alert_and_block
  firstSeenAt: timestamp("first_seen_at").defaultNow().notNull(),
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  // Index for fast lookups by userId and agentName
  userAgentIdx: index("user_agent_idx").on(table.userId, table.name),
}));

export const permissionViolations = pgTable("permission_violations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  agentId: text("agent_id").notNull(),
  action: text("action").notNull(),
  resource: text("resource"), // Optional resource identifier
  roleId: integer("role_id").references(() => agentRoles.id),
  violationType: text("violation_type").notNull(), // unauthorized_action, rate_limit, resource_access
  severity: text("severity").default("medium").notNull(), // low, medium, high, critical
  details: text("details"), // JSON string with violation details
  resolved: boolean("resolved").default(false).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
}, (table) => ({
  userViolationIdx: index("violation_user_idx").on(table.userId),
  agentViolationIdx: index("violation_agent_idx").on(table.agentId),
  timestampIdx: index("violation_timestamp_idx").on(table.timestamp),
}));

export const insertEarlyAccessRequestSchema = createInsertSchema(earlyAccessRequests).pick({
  email: true,
}).extend({
  email: z.string().email("Invalid email format"),
});

export const insertMagicLoginLinkSchema = createInsertSchema(magicLoginLinks).pick({
  userId: true,
  token: true,
  expiresAt: true,
}).extend({
  userId: z.number().positive(),
  token: z.string().min(32),
  expiresAt: z.date(),
});

export const insertApiCallSchema = createInsertSchema(apiCalls).pick({
  userId: true,
  endpoint: true,
  success: true,
}).extend({
  userId: z.number().positive(),
  endpoint: z.string().min(1),
  success: z.boolean().default(true),
});

export const insertAgentSchema = createInsertSchema(agents).pick({
  userId: true,
  name: true,
  displayName: true,
  metadata: true,
  roleId: true,
  enforcementMode: true,
}).extend({
  userId: z.number().positive(),
  name: z.string().min(1, "Agent name is required"),
  displayName: z.string().optional(),
  metadata: z.string().default('{}'),
  roleId: z.number().positive().optional(),
  enforcementMode: z.enum(["monitor_only", "block_violations", "alert_and_block"]).default("monitor_only"),
});

export const insertAgentRoleSchema = createInsertSchema(agentRoles).pick({
  userId: true,
  name: true,
  description: true,
  permissions: true,
  isSystem: true,
}).extend({
  userId: z.number().positive().optional(),
  name: z.string().min(1, "Role name is required"),
  description: z.string().optional(),
  permissions: z.string(), // JSON array of permissions
  isSystem: z.boolean().default(false),
});

export const insertPermissionViolationSchema = createInsertSchema(permissionViolations).pick({
  userId: true,
  agentId: true,
  action: true,
  resource: true,
  roleId: true,
  violationType: true,
  severity: true,
  details: true,
}).extend({
  userId: z.number().positive(),
  agentId: z.string().min(1),
  action: z.string().min(1),
  resource: z.string().optional(),
  roleId: z.number().positive().optional(),
  violationType: z.enum(["unauthorized_action", "rate_limit", "resource_access"]),
  severity: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  details: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type SecurityEvent = typeof securityEvents.$inferSelect;
export type InsertSecurityEvent = Omit<typeof securityEvents.$inferInsert, 'id' | 'createdAt'>;
export type SecurityAlert = typeof securityAlerts.$inferSelect;
export type InsertSecurityAlert = Omit<typeof securityAlerts.$inferInsert, 'id' | 'createdAt'>;
export type InsertEarlyAccessRequest = z.infer<typeof insertEarlyAccessRequestSchema>;
export type EarlyAccessRequest = typeof earlyAccessRequests.$inferSelect;
export type InsertMagicLoginLink = z.infer<typeof insertMagicLoginLinkSchema>;
export type MagicLoginLink = typeof magicLoginLinks.$inferSelect;
export type InsertApiCall = z.infer<typeof insertApiCallSchema>;
export type ApiCall = typeof apiCalls.$inferSelect;
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agents.$inferSelect;
export type InsertAgentRole = z.infer<typeof insertAgentRoleSchema>;
export type AgentRole = typeof agentRoles.$inferSelect;
export type InsertPermissionViolation = z.infer<typeof insertPermissionViolationSchema>;
export type PermissionViolation = typeof permissionViolations.$inferSelect;
