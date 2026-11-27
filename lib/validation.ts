import { z } from "zod";

const email = z.email().transform((value) => value.trim().toLowerCase());

export const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(128, "Password must be at most 128 characters.")
  .regex(/[A-Za-z]/, "Password must contain a letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required.").max(128),
});

export const createUserSchema = z.object({
  email,
  password: passwordSchema,
  name: z.string().trim().min(1).max(100).optional(),
  roleIds: z.array(z.string().min(1)).max(20).default([]),
});

export const updateUserSchema = z
  .object({
    email: email.optional(),
    name: z.string().trim().min(1).max(100).nullable().optional(),
    password: passwordSchema.optional(),
    isActive: z.boolean().optional(),
    roleIds: z.array(z.string().min(1)).max(20).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update.",
  );

export const roleNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(50)
  .regex(/^[A-Z][A-Z0-9_]*$/, "Use uppercase letters, numbers and underscores.");

export const createRoleSchema = z.object({
  name: roleNameSchema,
  description: z.string().trim().max(200).optional(),
  permissionKeys: z.array(z.string().min(1)).max(50).default([]),
});

export const updateRoleSchema = z
  .object({
    description: z.string().trim().max(200).nullable().optional(),
    permissionKeys: z.array(z.string().min(1)).max(50).optional(),
  })
  .refine(
    (value) => value.description !== undefined || value.permissionKeys !== undefined,
    "Provide at least one field to update.",
  );

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};

export const userListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  ...pagination,
});

export const auditListQuerySchema = z.object({
  action: z.string().trim().max(50).optional(),
  userId: z.string().trim().max(100).optional(),
  resourceType: z.string().trim().max(50).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  ...pagination,
});
