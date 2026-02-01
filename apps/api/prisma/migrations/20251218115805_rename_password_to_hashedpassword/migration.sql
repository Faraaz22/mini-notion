/*
  Warnings:

  - Renamed the column `password` to `hashedPassword` on the `User` table.

*/
-- AlterTable
ALTER TABLE "User" RENAME COLUMN "password" TO "hashedPassword";
