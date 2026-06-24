/*
  Warnings:

  - Added the required column `fri` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mon` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sat` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sun` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Added the required column `thu` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tue` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Added the required column `wed` to the `Item` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "fri" INTEGER NOT NULL,
ADD COLUMN     "mon" INTEGER NOT NULL,
ADD COLUMN     "sat" INTEGER NOT NULL,
ADD COLUMN     "sun" INTEGER NOT NULL,
ADD COLUMN     "thu" INTEGER NOT NULL,
ADD COLUMN     "tue" INTEGER NOT NULL,
ADD COLUMN     "wed" INTEGER NOT NULL;
