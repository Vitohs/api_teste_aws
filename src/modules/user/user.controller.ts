import { Body, ConflictException, Controller, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiInternalServerErrorResponse } from '@nestjs/swagger';
import { UserService } from './user.service.js';
import { CreateUserDTO } from './dtos/create-user.dto.js';
import { ResponseUserDTO } from './dtos/response-user.dto.js';
import { ExceptionResponse } from '../../common/helper/dto/exception-response.dto.js';

@Controller('user')
export class UserController {
    constructor(private readonly service: UserService) {}
    @Post()
    @ApiCreatedResponse({ description: "success in create user", type: ResponseUserDTO })
    @ApiConflictResponse({ description: "error because email exists.", type: ExceptionResponse })
    @ApiBadRequestResponse({ description: "class-validator alerts in your body", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    create(@Body() data: CreateUserDTO) {
        return this.service.create_user(data)
    }
}
