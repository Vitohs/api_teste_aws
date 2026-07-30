import { jest } from '@jest/globals'

export const PrismaServiceMock = () => ({
    $transaction: jest.fn(),
    user: { 
        create: jest.fn(),
        findUnique: jest.fn()
     },
     product: {
        create: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn()
     },
     cart: {
         upsert: jest.fn(),
         create: jest.fn(),
         update: jest.fn(),
         findMany: jest.fn(),
         findUnique: jest.fn(),
         findFirst: jest.fn()
     },
     cartItem: {
         upsert: jest.fn(),
         create: jest.fn(),
         update: jest.fn(),
         delete: jest.fn(),
         findUnique: jest.fn(),
         deleteMany: jest.fn()
     },
     order: {
        create: jest.fn()
     }
})