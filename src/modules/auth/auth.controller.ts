import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDTO } from './dto/login-user.dto.js';
import { AuthToken } from './guard/auth-token.guard.js';
import { TokenPayloadParam } from './utils/param/token-payload.param.js';
import { PayloadDTO } from './dto/payload.dto.js';
import { ApiAcceptedResponse, ApiBadRequestResponse, ApiInternalServerErrorResponse } from '@nestjs/swagger';
import { LoginResponseDTO } from './dto/login-response.dto.js';
import { MessageResponseDTO } from './dto/message-response.dto.js';
import { ExceptionResponse } from '../../common/helper/dto/exception-response.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly service: AuthService) {}

    @Post()
    @ApiAcceptedResponse({ description: "user autenticate successfully", type: LoginResponseDTO })
    @ApiBadRequestResponse({ description: "if user wrong your email or password, throw this", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    login(@Body() data: LoginDTO) {
        return this.service.authenticate(data)
    }

    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "logout success", type: MessageResponseDTO })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Post('logout')
    logout(@TokenPayloadParam() token: PayloadDTO) {
        return this.service.logout()
    }
}
