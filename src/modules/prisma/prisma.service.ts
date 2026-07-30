import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../../generated/prisma/client.js';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        super({ adapter: new PrismaMariaDb(process.env.DATABASE_URL!) })
    }

    async onModuleInit() {
        try {
            await this.$connect()
        } catch (error) {
            console.error('error:', error)
            throw error
        }
    }

    async onModuleDestroy() {
        await this.$disconnect()
    }
}
