import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDTO } from './dtos/create-user.dto.js';
import { create_response } from '../../common/helper/res/create-response.helper.js';
import { hashService } from '../../common/services/hashing.service.js';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService, private readonly hash: hashService) {}

    async create_user(data: CreateUserDTO) {
        await this.email_empty_or_fail(data.email) 
        const hash = await this.hash.hash(data.password)
        const user = await this.prisma.user.create(
            {   
                data: { ...data, password: hash }, 
                select: { name: true, email: true, active: true } 
            }
        )
        return create_response("user created :)", user)
    }

    async email_empty_or_fail(email: string) : Promise<boolean> {
        const user = await this.prisma.user.findUnique({ where: { email: email } })
        if(user) throw new ConflictException("email exists.")
        return true
    }
}
