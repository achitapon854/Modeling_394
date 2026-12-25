import { z } from 'zod';

const pricePerDaySchema = z.number()
  .min(0, 'ราคาต่อวันต้องไม่ติดลบ')
  .max(99_999_999.99, 'ราคาต่อวันเกินค่าสูงสุด')
  .refine((value) => Number(value.toFixed(2)) === value, {
    message: 'ราคาต่อวันต้องมีทศนิยมไม่เกิน 2 ตำแหน่ง',
  });

const EquipmentCategorySchema = z.string()
  .trim()
  .min(1, 'ต้องระบุหมวดหมู่อุปกรณ์')
  .max(30, 'หมวดหมู่ต้องยาวไม่เกิน 30 อักขระ');

const EquipmentFields = z.object({
  name: z.string().trim().min(1, 'ต้องระบุชื่ออุปกรณ์').max(120),
  assetCode: z.string().trim().min(1, 'ต้องระบุรหัสครุภัณฑ์').max(20),
  category: EquipmentCategorySchema,
  status: z.enum(['available', 'borrowed', 'repair']),
  pricePerDay: pricePerDaySchema,
  stock: z.number()
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ')
    .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
    .default(0),
  year: z.number().int().min(2550).max(2569),
});

export const CreateEquipmentSchema = EquipmentFields.refine(
  (equipment) =>
    equipment.status !== 'repair' || equipment.pricePerDay === 0,
  {
    path: ['pricePerDay'],
    message: 'อุปกรณ์สถานะ repair ต้องมี pricePerDay เป็น 0',
  },
);

export const UpdateEquipmentSchema = EquipmentFields.partial()
  .strict()
  .refine((equipment) => Object.keys(equipment).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  });

export const QueryEquipmentsSchema = z.object({
  category: EquipmentCategorySchema.optional(),
  status: EquipmentFields.shape.status.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchEquipmentsSchema = z.object({
  q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateEquipmentInput = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsInput = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsInput = z.infer<typeof SearchEquipmentsSchema>;
