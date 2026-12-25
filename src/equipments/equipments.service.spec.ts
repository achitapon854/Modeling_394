import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEquipmentSchema } from './schemas/equipment.schema.js';
import { EquipmentsService } from './equipments.service.js';

describe('EquipmentsService', () => {
  let service: EquipmentsService;
  const prisma = {
    equipment: {
      create: vi.fn(),
      updateMany: vi.fn(),
      findUnique: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        EquipmentsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = module.get(EquipmentsService);
  });

  it('accepts category text up to 30 characters', () => {
    const equipment = {
      name: 'อุปกรณ์ทดสอบ',
      assetCode: 'EQ-CUSTOM-01',
      category: 'audio equipment',
      status: 'available',
      pricePerDay: 100,
      stock: 1,
      year: 2569,
    };

    expect(CreateEquipmentSchema.safeParse(equipment).success).toBe(true);
    expect(
      CreateEquipmentSchema.safeParse({
        ...equipment,
        category: 'x'.repeat(30),
      }).success,
    ).toBe(true);
    expect(
      CreateEquipmentSchema.safeParse({
        ...equipment,
        category: 'x'.repeat(31),
      }).success,
    ).toBe(false);
  });

  it('enforces nonnegative stock and a nonnegative two-decimal price', () => {
    const equipment = {
      name: 'อุปกรณ์ทดสอบ',
      assetCode: 'EQ-PRICE-01',
      category: 'camera',
      status: 'available',
      pricePerDay: 99.99,
      stock: 0,
      year: 2569,
    };

    expect(CreateEquipmentSchema.safeParse(equipment).success).toBe(true);
    expect(
      CreateEquipmentSchema.safeParse({
        ...equipment,
        pricePerDay: 99.999,
      }).success,
    ).toBe(false);
    expect(
      CreateEquipmentSchema.safeParse({
        ...equipment,
        pricePerDay: -0.01,
      }).success,
    ).toBe(false);
    expect(
      CreateEquipmentSchema.safeParse({
        ...equipment,
        stock: -1,
      }).success,
    ).toBe(false);
  });

  it('returns a 409 conflict identifying assetCode when it is already used', async () => {
    prisma.equipment.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.10.1',
        meta: { target: ['assetCode'] },
      }),
    );

    const error = await service.create({
      name: 'กล้องทดสอบ',
      assetCode: 'EQ-00000000000000001',
      category: 'camera',
      status: 'available',
      pricePerDay: 500,
      stock: 1,
      year: 2569,
    }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ConflictException);
    if (!(error instanceof ConflictException)) {
      throw new Error('Expected assetCode conflict');
    }
    expect(error.getStatus()).toBe(409);
    expect(error.getResponse()).toMatchObject({
      errors: [{ field: 'assetCode' }],
    });
  });

  it('rejects borrowing when stock is zero without changing inventory', async () => {
    prisma.equipment.updateMany.mockResolvedValue({ count: 0 });
    prisma.equipment.findUnique.mockResolvedValue({ id: 3, stock: 0 });

    const error = await service.borrow(3).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(BadRequestException);
    if (!(error instanceof BadRequestException)) {
      throw new Error('Expected insufficient-stock error');
    }
    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: expect.stringContaining('stock คงเหลือเป็นศูนย์'),
    });
    expect(prisma.equipment.updateMany).toHaveBeenCalledWith({
      where: { id: 3, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
  });
});
