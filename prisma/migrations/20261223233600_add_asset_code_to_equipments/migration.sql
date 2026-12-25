-- Add nullable first so existing equipment rows can be assigned distinct codes.
ALTER TABLE `equipments`
    ADD COLUMN `assetCode` VARCHAR(20) NULL;

UPDATE `equipments`
SET `assetCode` = CONCAT('EQ-', LPAD(`id`, 17, '0'))
WHERE `assetCode` IS NULL;

ALTER TABLE `equipments`
    MODIFY `assetCode` VARCHAR(20) NOT NULL,
    ADD UNIQUE INDEX `equipments_assetCode_key` (`assetCode`);
