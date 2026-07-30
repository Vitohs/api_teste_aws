import { beforeEach, describe, jest, it, expect } from '@jest/globals'
import { UserService } from './user.service.js'
import { PrismaService } from '../prisma/prisma.service.js'
import { hashService } from '../../common/services/hashing.service.js'
import { Test, TestingModule } from '@nestjs/testing'
import { PrismaServiceMock } from '../../common/mocks/prisma-service.mock.js'
import { hashServiceMock } from '../../common/mocks/hash-service.mock.js'
import { UserMock } from '../../common/mocks/create-user.mock.js'
import { ConflictException } from '@nestjs/common'

describe("userService", () => {
    let userService: UserService
    let prismaService: PrismaService
    let hash_Service: hashService

    beforeEach( async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                { provide: PrismaService, useValue: PrismaServiceMock() },
                { provide: hashService, useValue: hashServiceMock() }
            ]
        }).compile()
        userService = module.get<UserService>(UserService)
        prismaService = module.get<PrismaService>(PrismaService)
        hash_Service = module.get<hashService>(hashService)
    })

    it("should be define user service", () => {
        expect(userService).toBeDefined()
    })

    describe("create", () => {
        it("should create user", async () => {
            const data = UserMock
            const pwd_hash = "oiiiiiiiiiiiiiiiiii"
            const createdAt_mock = new Date("2026-04-17T21:00:00.000Z")
            const user_created = {
                name: data.name,
                email: data.email,
                password: pwd_hash
            }

            jest.spyOn(prismaService.user, "findUnique").mockResolvedValue(null)
            jest.spyOn(hash_Service, "hash").mockResolvedValue(pwd_hash)
            jest
            .spyOn(prismaService.user, "create")
            .mockResolvedValue(user_created as any)

            const result = await userService.create_user(data)

            expect(prismaService.user.findUnique).toHaveBeenCalledTimes(1)
            expect(prismaService.user.create).toHaveBeenCalledTimes(1)
            expect(prismaService.user.create).toHaveBeenCalledWith({
                data: {
                    name: data.name,
                    active: true,
                    email: data.email,
                    password: pwd_hash 
                },
                select: {
                    name: true,
                    email: true,
                    active: true
                }
            })

            expect(hash_Service.hash).toHaveBeenCalledWith(data.password);
            
        })
        it("should not create user because email exists", async () => {
            const data = UserMock
            const createdAt_mock = new Date('2026-02-03T10:00:00.000Z');
            const user_created_mock = {
                id: 1,
                name: data.name,
                email: data.email,
                password: 'hashedPassword',
                createdAt: createdAt_mock,
                active: true,
                avatar: null,
            };
            
            jest.spyOn(prismaService.user, "findUnique").mockResolvedValue(user_created_mock as any)

            await expect(userService.create_user(data)).rejects.toThrow(
                ConflictException,
            )

            expect(prismaService.user.findUnique).toHaveBeenCalledTimes(1)

        })
    })
})