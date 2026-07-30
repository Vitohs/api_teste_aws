import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import jwtSetting from "../setting/jwt.setting.js";
import type { ConfigType } from "@nestjs/config";
import { REQUEST_TOKEN_PAYLOAD } from "../utils/constants/auth.constant.js";

@Injectable()
export class AuthToken implements CanActivate {
    constructor(
            @Inject(jwtSetting.KEY) 
            private readonly jwtConfig: ConfigType<typeof jwtSetting>,
            private readonly jwtService: JwtService
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request: Request = context.switchToHttp().getRequest()
        const token = this.extract_token(request)
        if(!token) throw new UnauthorizedException("token not found.")
        
        try {
            const payload = await this.jwtService.verifyAsync(token, this.jwtConfig)
            request[REQUEST_TOKEN_PAYLOAD] = payload
        } catch (error) {
            throw new UnauthorizedException("unhautorization access.")
        }
        
        return true
    }

    private extract_token(req: Request) {
        const authorization = req.headers?.authorization
        if(!authorization || typeof authorization != "string") return
        return authorization.split(" ")[1]
    }
}