import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { AuthToken } from '../auth/guard/auth-token.guard.js';
import { TokenPayloadParam } from '../auth/utils/param/token-payload.param.js';
import { PayloadDTO } from '../auth/dto/payload.dto.js';
import { CreateProductDTO } from './dtos/create-product.dto.js';
import { UpdateProductDTO } from './dtos/update-product.dto.js';
import { ProductToCartDTO } from './dtos/add-product-to-cart.dto.js';
import { ApiAcceptedResponse, ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiInternalServerErrorResponse, ApiNotFoundResponse, ApiUnauthorizedResponse, ApiUnprocessableEntityResponse } from '@nestjs/swagger';
import { CreateProductResponseDTO } from './dtos/create-response.dto.js';
import { GetProductResponseDTO } from './dtos/get-response.dto.js';
import { GetCartResponseDTO } from './dtos/get-cart-response.dto.js';
import { MessageResponseDTO } from '../auth/dto/message-response.dto.js';
import { ExceptionResponse } from '../../common/helper/dto/exception-response.dto.js';

@Controller('product')
export class ProductController {
    constructor(private readonly service: ProductService) {}

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiCreatedResponse({ description: "create product success", type: CreateProductResponseDTO })
    @ApiBadRequestResponse({ description: "failed in validator check", type: ExceptionResponse })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Post()
    create(@Body() data: CreateProductDTO, @TokenPayloadParam() token: PayloadDTO) {
        return this.service.create_product(data, token)
    }

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "get products success", type: GetProductResponseDTO, isArray: true })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Get()
    get_products(@TokenPayloadParam() token: PayloadDTO) {
        return this.service.get_products(token)
    }

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "success in return your cart", type: GetCartResponseDTO, isArray: true })
    @ApiNotFoundResponse({ description: "not found user's cart", type: ExceptionResponse})
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Get("/get-cart")
    get_cart(@TokenPayloadParam() token: PayloadDTO) {
        return this.service.get_cart(token)
    }

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "success in add proct in your cart", type: MessageResponseDTO })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Post("/add-to-cart")
    add_to_cart(@Body() data: ProductToCartDTO, @TokenPayloadParam() token: PayloadDTO) {
        return this.service.add_to_cart(data, token)
    }    

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "success in create your order", type: MessageResponseDTO })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiUnprocessableEntityResponse({ description: "not have product in your cart", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Post("/make-order")
    make_order(@TokenPayloadParam() token: PayloadDTO) {
        return this.service.make_order(token)
    }
    
    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "get product success", type: GetProductResponseDTO })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Get("/:id")
    get_product(@Param("id", ParseIntPipe) id: number, @TokenPayloadParam() token: PayloadDTO) {
        return this.service.get_product(id, token)
    }

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiCreatedResponse({ description: "product updated success", type: CreateProductResponseDTO })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Patch("/:id")
    update_product(@Param("id", ParseIntPipe) id: number, @Body() data: UpdateProductDTO, @TokenPayloadParam() token: PayloadDTO) {
        return this.service.update_product(id, data, token)
    }

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "'delete' product success", type: MessageResponseDTO })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Delete("/:id")
    delete_product(@Param("id", ParseIntPipe) id: number, @TokenPayloadParam() token: PayloadDTO) {
        return this.service.delete_product(id, token)
    }

    @ApiBearerAuth()
    @UseGuards(AuthToken)
    @ApiAcceptedResponse({ description: "remove product in your cart success", type: MessageResponseDTO })
    @ApiNotFoundResponse({ description: "not found product", type: ExceptionResponse })
    @ApiUnauthorizedResponse({ description: "token not found or unauthorization token", type: ExceptionResponse })
    @ApiInternalServerErrorResponse({ description: "internal server error", type: ExceptionResponse })
    @Delete("/remove-product/:id")
    remove_product(@Param("id", ParseIntPipe) id: number, @TokenPayloadParam() token: PayloadDTO) {
        return this.service.remove_product(id, token)
    }

}
