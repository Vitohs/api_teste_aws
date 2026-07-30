import { Injectable, NotFoundException, NotImplementedException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PayloadDTO } from '../auth/dto/payload.dto.js';
import { CreateProductDTO } from './dtos/create-product.dto.js';
import { create_response } from '../../common/helper/res/create-response.helper.js';
import { get_response } from '../../common/helper/res/get-response.helper.js';
import { UpdateProductDTO } from './dtos/update-product.dto.js';
import { message_response } from '../../common/helper/res/message-response.helper.js';
import { ProductToCartDTO } from './dtos/add-product-to-cart.dto.js';

@Injectable()
export class ProductService {
    constructor(private prisma: PrismaService) {}

    async create_product(data: CreateProductDTO, token: PayloadDTO) {
        const product = await this.prisma.product.create(
            { 
                data: data, 
                select: { name: true, description: true, price: true, stock: true } 
            }
        )
        return create_response("create success :)", product)
    }

    async get_products(token: PayloadDTO) {
        const products = await this.prisma.product.findMany(
            { 
                where: { active: true }, 
                select: { name: true, description: true, price: true, stock: true } 
            }
        )
        return get_response(products)
    }

    async get_product(id: number, token: PayloadDTO) {
        const product = await this.prisma.product.findFirst(
            { 
                where: { id: id, AND: { active: true } },
                select: { name: true, description: true, price: true, stock: true }
            }
        )
        if(!product) throw new NotFoundException("product not found.")
        return get_response(product)
    }

    async update_product(id: number, data: UpdateProductDTO, token: PayloadDTO) {
        const product = await this.find_or_not_found(id)
        const productUpdated = await this.prisma.product.update(
            { 
                where: { id: product.id }, 
                data: data,
                select: { name: true, description: true, price: true, stock: true }
            }
        )
        return create_response("product updated :)", productUpdated)
    }

    async delete_product(id: number, token: PayloadDTO) {
        const product = await this.find_or_not_found(id)
        await this.prisma.product.update(
            { 
                where: { id: product.id },
                data: { active: false } 
            }
        )
        return message_response("product deleted success :)")
    }

    async add_to_cart(data: ProductToCartDTO, token: PayloadDTO) {
        const product = await this.find_or_not_found(data.id_product)
        if(data.quantity > product.stock) throw new UnprocessableEntityException("this quantity exceeds our stock for this product")
        const cart = await this.prisma.cart.upsert(
            { 
                where: { id_user: token.sub },
                update: {  },
                create: { id_user: token.sub }
            }
        )
        await this.prisma.cartItem.upsert(
            { 
                where: {
                    id_cart_id_product: {
                        id_product: data.id_product,
                        id_cart: cart.id
                    }
                },
                update: { quantity: { increment: data.quantity } },
                create: { id_product: data.id_product, quantity: data.quantity, id_cart: cart.id }
            }
        )
        await this.prisma.product.update(
            { 
                where: { id: data.id_product },
                data: { stock: { decrement: data.quantity } }
            }
        )
        return message_response("product add success :)")
    }

    async remove_product(id: number, token: PayloadDTO) {
        const cart = await this.find_cart_or_not_found(token.sub)
        const product = await this.find_product_in_cart_or_not_found(id, cart.id)
        await this.prisma.cartItem.delete(
            {
                where: { id_cart_id_product: { id_cart: cart.id, id_product: product.id } }
            }
        )
        await this.prisma.product.update(
            {
                where: { id: product.id },
                data: { stock: { increment: product.quantity } }
            }
        )
        return message_response("product remove in your cart.")
    }

    async get_cart(token: PayloadDTO) {
        const cart = await this.find_cart_with_products(token.sub)
        const actual_price: number = cart.items.reduce((acc,curr)=>acc + (curr.product.price.toNumber() * curr.quantity), 0)
        const cart_user = {
            cart,
            price: actual_price
        }
        return get_response(cart_user)
    }

    async make_order(token: PayloadDTO) {
        const cart = await this.find_cart_with_products(token.sub)
        const id_cart = await this.find_cart_or_not_found(token.sub)
        if(cart.items.length === 0) throw new UnprocessableEntityException("you not have product in your cart for purchase.")
        return await this.prisma.$transaction(async (vh) => {
            const price_order = cart.items.reduce((acc, curr) => acc + (curr.product.price.toNumber() * curr.quantity) ,0)
            const order = await this.prisma.order.create(
                {
                    data: {
                        id_user: token.sub,
                        price: price_order,
                        items: { 
                            create: cart.items.map(item => (
                                { 
                                    id_product: item.product.id,
                                    quantity: item.quantity,
                                    unit_price: item.product.price
                                }
                            )) 
                        }
                    }
                }
            )
            await this.prisma.cartItem.deleteMany(
                {
                    where: { id_cart: id_cart.id }
                }
            )
            return message_response("order created, paid him.")
        })
    }

    private async find_cart_with_products(id: number) {
        const cart = await this.prisma.cart.findUnique(
            { 
                where: { id_user: id },
                select: {
                    items: { 
                        select: { 
                            quantity: true, 
                            product: { select: { name: true, price: true, id: true } } 
                        } 
                    },
                } 
            }
        )
        if(!cart) throw new NotFoundException("not found your cart.")
        return cart
    }
    
    private async find_or_not_found(id: number) {
        const product = await this.prisma.product.findFirst(
            { 
                where: { id: id, AND: { active: true } } 
            }
        )
        if(!product) throw new NotFoundException("product not found.")
        return product
    }

    private async find_product_in_cart_or_not_found(id_product: number, id_cart: number) {
        const product = await this.prisma.cartItem.findUnique(
            { 
                where: { 
                    id_cart_id_product: { id_cart: id_cart, id_product: id_product } 
                } 
            }
        )
        if(!product) throw new NotFoundException("not found  this product in your cart.")
        return product
    }

    private async find_cart_or_not_found(id: number) {
        const cart = await this.prisma.cart.findUnique({ where: { id_user: id } })
        if(!cart) throw new NotFoundException("not found your cart.")
        return cart
    }
}
