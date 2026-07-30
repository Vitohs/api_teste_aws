import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashService } from '../../common/services/hashing.service.js';
import { LoginDTO } from './dto/login-user.dto.js';
import jwtSetting from './setting/jwt.setting.js';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { token_response } from '../../common/helper/res/token-response.helper.js';
import { message_response } from '../../common/helper/res/message-response.helper.js';


@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService, 
        private readonly hash: hashService,

        @Inject(jwtSetting.KEY) 
        // tive que mudar a nomeclatura para parar o erro do ts associando a tipagem com o campo.
        private readonly jwtConfig: ConfigType<typeof jwtSetting>,
        private readonly jwtService: JwtService
    ) {}
    
    async authenticate(data: LoginDTO) {
        const user = await this.email_exists_or_fail(data.email)
        // achei que ia precisar de narrowing aqui btw.
        const passwordIsValid = await this.hash.compare(data.password, user.password)
        if(!passwordIsValid) throw new BadRequestException("email or password is wrong.")
        const token = await this.jwtService.signAsync(
            { sub: user.id, email: user.email },
            { secret: this.jwtConfig.secret, expiresIn: this.jwtConfig.ttl }
        )
        return token_response("success :)", token)
    }

    logout() {
        return message_response("logout success :)")
    }

    private async email_exists_or_fail(email: string) {
        const user = await this.prisma.user.findUnique({ where: { email: email } })
        if(!user) throw new NotFoundException("error, try again.")
        return user
    }
}
