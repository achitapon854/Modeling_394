import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Equipment } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { throwZodValidationError } from '../common/pipes/zod-validation-error.js';
import {
  CreateEquipmentSchema,
  type CreateEquipmentInput,
  type UpdateEquipmentInput,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(category: string | undefined, status: string | undefined, page: number, limit: number) {
    const where = {
      ...(category ? { category } : {}),
      ...(status ? { status } : {}),
    };
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.equipment.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data = page > totalPages ? [] : await tx.equipment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data: data.map((item) => this.toResponse(item)),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async search(keyword: string) {
    const items = await this.prisma.equipment.findMany({
      where: { name: { contains: keyword } },
      orderBy: { id: 'asc' },
    });
    return items.map((item) => this.toResponse(item));
  }

  async findOne(id: number) {
    const item = await this.prisma.equipment.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return this.toResponse(item);
  }

  async create(dto: CreateEquipmentInput) {
    try {
      const item = await this.prisma.equipment.create({ data: dto });
      return this.toResponse(item);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, changes: UpdateEquipmentInput) {
    const item = await this.findOne(id);
    const result = CreateEquipmentSchema.safeParse({ ...item, ...changes });
    if (!result.success) throwZodValidationError(result.error);
    try {
      const updated = await this.prisma.equipment.update({
        where: { id },
        data: changes,
      });
      return this.toResponse(updated);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async borrow(id: number) {
    const result = await this.prisma.equipment.updateMany({
      where: { id, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
    if (result.count === 0) {
      const item = await this.prisma.equipment.findUnique({ where: { id } });
      if (!item) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
      throw new BadRequestException({
        statusCode: 400,
        message: 'ไม่สามารถยืมอุปกรณ์ได้ เนื่องจาก stock คงเหลือเป็นศูนย์',
      });
    }
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.equipment.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private toResponse(item: Equipment) {
    return { ...item, pricePerDay: item.pricePerDay.toNumber() };
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }

    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }

    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{
          field: 'assetCode',
          message: 'รหัสครุภัณฑ์นี้ถูกใช้ไปแล้ว',
        }],
      });
    }

    if (error.code === 'P2000') {
      const details = error.meta?.driverAdapterError as {
        cause?: { column?: string };
      } | undefined;
      const column = details?.cause?.column ?? error.meta?.column_name;
      return new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: typeof column === 'string' ? column : 'body',
          message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
        }],
      });
    }

    return error;
  }
}
