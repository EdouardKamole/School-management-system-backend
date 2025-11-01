-- AlterTable
ALTER TABLE "Parent" ADD COLUMN     "email" TEXT NOT NULL DEFAULT 'email@edu',
ADD COLUMN     "phone" TEXT NOT NULL DEFAULT '+232367342';

-- AlterTable
ALTER TABLE "Teacher" ADD COLUMN     "email" TEXT NOT NULL DEFAULT 'email@edu';
