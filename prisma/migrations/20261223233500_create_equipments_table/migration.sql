-- CreateTable
CREATE TABLE `equipments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `category` VARCHAR(30) NOT NULL,
    `status` VARCHAR(20) NOT NULL,
    `pricePerDay` DECIMAL(10, 2) NOT NULL,
    `stock` INTEGER NOT NULL DEFAULT 0,
    `year` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Preserve the ten equipment records that were previously held in memory.
INSERT INTO `equipments` (`id`, `name`, `category`, `status`, `pricePerDay`, `stock`, `year`)
VALUES
    (1, 'กล้อง DSLR Canon', 'camera', 'available', 500.00, 2, 2565),
    (2, 'โน้ตบุ๊ก Dell Latitude', 'laptop', 'available', 450.00, 1, 2566),
    (3, 'เซนเซอร์อุณหภูมิ', 'sensor', 'borrowed', 150.00, 0, 2564),
    (4, 'โปรเจกเตอร์ Epson', 'projector', 'available', 600.00, 2, 2567),
    (5, 'กล้องมิเรอร์เลส Sony', 'camera', 'repair', 0.00, 0, 2566),
    (6, 'โน้ตบุ๊ก Lenovo ThinkPad', 'laptop', 'borrowed', 480.00, 0, 2568),
    (7, 'เซนเซอร์วัดความชื้น', 'sensor', 'available', 180.00, 1, 2567),
    (8, 'โปรเจกเตอร์ BenQ', 'projector', 'borrowed', 620.00, 0, 2565),
    (9, 'กล้องวิดีโอ Panasonic', 'camera', 'available', 700.00, 1, 2568),
    (10, 'เซนเซอร์ตรวจจับการเคลื่อนไหว', 'sensor', 'repair', 0.00, 0, 2569);
