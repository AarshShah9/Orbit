-- Add ADMIN to role enum
ALTER TYPE "role_enum" ADD VALUE IF NOT EXISTS 'admin';
