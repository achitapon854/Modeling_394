-- AlterTable
ALTER TABLE `books`
    ADD COLUMN `isbn` VARCHAR(17) NULL,
    ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 0,
    ADD UNIQUE INDEX `books_isbn_key`(`isbn`);
