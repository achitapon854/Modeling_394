export type EquipmentSeed = {
  id: number;
  name: string;
  assetCode: string;
  category: 'camera' | 'laptop' | 'sensor' | 'projector';
  status: 'available' | 'borrowed' | 'repair';
  pricePerDay: number;
  stock: number;
  year: number;
};

export const equipments: EquipmentSeed[] = [
  { id: 1, name: 'กล้อง DSLR Canon', assetCode: 'EQ-00000000000000001', category: 'camera', status: 'available', pricePerDay: 500, stock: 2, year: 2565 },
  { id: 2, name: 'โน้ตบุ๊ก Dell Latitude', assetCode: 'EQ-00000000000000002', category: 'laptop', status: 'available', pricePerDay: 450, stock: 1, year: 2566 },
  { id: 3, name: 'เซนเซอร์อุณหภูมิ', assetCode: 'EQ-00000000000000003', category: 'sensor', status: 'borrowed', pricePerDay: 150, stock: 0, year: 2564 },
  { id: 4, name: 'โปรเจกเตอร์ Epson', assetCode: 'EQ-00000000000000004', category: 'projector', status: 'available', pricePerDay: 600, stock: 2, year: 2567 },
  { id: 5, name: 'กล้องมิเรอร์เลส Sony', assetCode: 'EQ-00000000000000005', category: 'camera', status: 'repair', pricePerDay: 0, stock: 0, year: 2566 },
  { id: 6, name: 'โน้ตบุ๊ก Lenovo ThinkPad', assetCode: 'EQ-00000000000000006', category: 'laptop', status: 'borrowed', pricePerDay: 480, stock: 0, year: 2568 },
  { id: 7, name: 'เซนเซอร์วัดความชื้น', assetCode: 'EQ-00000000000000007', category: 'sensor', status: 'available', pricePerDay: 180, stock: 1, year: 2567 },
  { id: 8, name: 'โปรเจกเตอร์ BenQ', assetCode: 'EQ-00000000000000008', category: 'projector', status: 'borrowed', pricePerDay: 620, stock: 0, year: 2565 },
  { id: 9, name: 'กล้องวิดีโอ Panasonic', assetCode: 'EQ-00000000000000009', category: 'camera', status: 'available', pricePerDay: 700, stock: 1, year: 2568 },
  { id: 10, name: 'เซนเซอร์ตรวจจับการเคลื่อนไหว', assetCode: 'EQ-00000000000000010', category: 'sensor', status: 'repair', pricePerDay: 0, stock: 0, year: 2569 },
];
