-- CreateEnum
CREATE TYPE "role_enum" AS ENUM ('user', 'moderator');

-- AlterTable
ALTER TABLE "interests" ADD COLUMN     "marked_profane" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "subcategories" ADD COLUMN     "marked_profane" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "role" "role_enum" NOT NULL DEFAULT 'user';

-- CreateTable
CREATE TABLE "flagged_users" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "num_offences" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flagged_users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flagged_users_user_id_key" ON "flagged_users"("user_id");

-- AddForeignKey
ALTER TABLE "flagged_users" ADD CONSTRAINT "flagged_users_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
