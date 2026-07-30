import { beforeEach, describe, jest, it, expect } from '@jest/globals'
import { PrismaService } from '../prisma/prisma.service.js'
import { Test, TestingModule } from '@nestjs/testing'
import { PrismaServiceMock } from '../../common/mocks/prisma-service.mock.js'
import { ProductService } from './product.service.js'
import { CreateProductDTO } from './dtos/create-product.dto.js'
import { CreateProductMock } from '../../common/mocks/create-product.mock.js'
import { tokenMock } from '../../common/mocks/payload-token.mock.js'
import { NotFoundException, UnprocessableEntityException } from '@nestjs/common'
import { ProductToCartDTO } from './dtos/add-product-to-cart.dto.js'
import { Cart } from '../../../generated/prisma/client.js'
import { ProductCartMock } from '../../common/mocks/product-with-cart.mock.js'
import { CartWithProductsMock } from '../../common/mocks/cart-with-products.mock.js'
import { IdCartMock } from '../../common/mocks/id-cart.mock.js'

describe("product service", () => {
    let productService: ProductService
    let prismaService: PrismaService
    
    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProductService,
                { provide: PrismaService, useValue: PrismaServiceMock() }
            ]
        }).compile()
        productService = module.get<ProductService>(ProductService)
        prismaService = module.get<PrismaService>(PrismaService)
    })

    it("should be define product service", () => {
        expect(productService).toBeDefined()
    })

    describe("products", () => {
        describe("create", () => {
            it("should create product", async () => {
                const data = CreateProductMock
                const token = tokenMock
                const product_created: CreateProductDTO = {
                    name: data.name,
                    description: data.description,
                    price: data.price,
                    stock: data.stock
                }

                jest.spyOn(prismaService.product, "create").mockResolvedValue(product_created as any)

                const result = await productService.create_product(data, token)

                expect(result).toEqual({
                    message: "create success :)",
                    data: product_created
                })
            })
        })

        describe("get", () => {
            it("should get one product", async () => {
                const token = tokenMock
                const product_found = CreateProductMock

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(product_found as any)

                const result = await productService.get_product(1, token)

                expect(prismaService.product.findFirst).toHaveBeenCalled()
                expect(prismaService.product.findFirst).toHaveBeenCalledWith(
                    {
                        where: { id: 1, AND: { active: true } },
                        select: { name: true, description: true, price: true, stock: true }
                    }
                )
                expect(result).toEqual({ 
                    data: product_found
                })
            }) 

            it("should not found product", async () => {
                const token = tokenMock

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(null)

                await expect(productService.get_product(1,token)).rejects.toThrow(NotFoundException)
 
                expect(prismaService.product.findFirst).toHaveBeenCalled()
            })

            it("should get all products", async () => {
                const token = tokenMock
                const products_founds: CreateProductDTO[] = [
                    { description: "oine", name: "nome", price: 10.00, stock: 21 },
                    { description: "dwqdqd", name: "qdqd", price: 10.00, stock: 21 },
                    { description: "wdaedw", name: "2e2e2", price: 1660.00, stock: 212 }
                    
                ]

                jest.spyOn(prismaService.product, "findMany").mockResolvedValue(products_founds as any | any[])

                const result = await productService.get_products(token)

                expect(result).toEqual({
                    data: products_founds
                }) 
            })
        })

        describe("update", () => {
            it("should update product", async () => {
                const token = tokenMock
                const product_found = CreateProductMock
                const update: Partial<CreateProductDTO> = {
                    price: 20000.00
                }

                const mock_product_updated: CreateProductDTO = {
                    ...product_found,
                    ...update
                }

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(product_found as any)
                jest.spyOn(prismaService.product, "update").mockResolvedValue(mock_product_updated as any)

                const result = await productService.update_product(1, update, token)
                
                expect(result).toEqual({
                    message: "product updated :)",
                    data: mock_product_updated 
                })

            })
            it("should not update product because not found", async () => {
                const token = tokenMock
                const update = CreateProductMock
                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(null)

                await expect(productService.update_product(1, update, token)).rejects.toThrow(NotFoundException) 
            })
        })

        describe("delete", () => {
            it("should delete product", async () => {
                const token = tokenMock
                const product_found = CreateProductMock

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(product_found as any)

                const result = await productService.delete_product(1,token)

                expect(prismaService.product.update).toHaveBeenCalled()
                expect(prismaService.product.findFirst).toHaveBeenCalled()

                expect(result).toEqual({
                    message: "product deleted success :)"
                })
            })

            it("should not found product", async () => {
                const token = tokenMock

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(null)

                await expect(productService.delete_product(1,token)).rejects.toThrow(NotFoundException)
            })
        })
    })

    describe("cart", () => {
        describe("add product", () => {
            it("should add product in cart", async () => {
                const token = tokenMock
                const product_found = CreateProductMock
                const product_body: ProductToCartDTO = {
                    id_product: 1,
                    quantity: 1
                }
                const cart: Cart = {
                    id: 1,
                    createdAt: new Date,
                    id_user: token.sub
                }

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(product_found as any)
                jest.spyOn(prismaService.cart, "upsert").mockResolvedValue(cart as any)

                const result = await productService.add_to_cart(product_body, token)
 
                expect(result).toEqual({
                    message: "product add success :)"
                })
            })
 
            it("should not add to cart because the quantity is > than stock", async () => {
                const token = tokenMock
                const product_found = CreateProductMock
                const product_body: ProductToCartDTO = {
                    id_product: 1, 
                    quantity: 11222
                }
                const cart: Cart = {
                    id: 1,
                    createdAt: new Date, 
                    id_user: token.sub
                }

                jest.spyOn(prismaService.product, "findFirst").mockResolvedValue(product_found as any)
                jest.spyOn(prismaService.product, "upsert").mockResolvedValue(cart as any)

                await expect(productService.add_to_cart(product_body, token)).rejects.toThrow(UnprocessableEntityException)
            })
        })

        describe("remove product in cart", () => {
            it("should remove product", async () => {
                const token = tokenMock
                const product_found = ProductCartMock
                const cart: Cart = {
                    createdAt: new Date,
                    id: 1,
                    id_user: 171
                }

                jest.spyOn(prismaService.cart, "findUnique").mockResolvedValue(cart as any)
                jest.spyOn(prismaService.cartItem, "findUnique").mockResolvedValue(product_found as any)
                
 
                const result = await productService.remove_product(1, token)

                expect(result).toEqual({
                    message: "product remove in your cart."
                })
            })
            it("should not remove because not found cart", async () => {
                const token = tokenMock

                jest.spyOn(prismaService.cart, "findUnique").mockResolvedValue(null)

                await expect(productService.remove_product(157, token)).rejects.toThrow(NotFoundException)
            })
            it("should not remove because not found product in cart", async () => {
                const token = tokenMock
                const cart: Cart = {
                    id: 1,
                    id_user: 171,
                    createdAt: new Date
                }

                jest.spyOn(prismaService.cart, "findUnique").mockResolvedValue(cart as any)
                jest.spyOn(prismaService.cartItem, "findUnique").mockResolvedValue(null)

                await expect(productService.remove_product(90000, token)).rejects.toThrow(NotFoundException)
            })
        })

        describe("get items in cart", () => {
            it("should get cart", async () => {
                const token = tokenMock
                const cart = CartWithProductsMock
                const price = cart.items.reduce((acc, curr) => acc + (curr.product.price.toNumber() * curr.quantity), 0)

                jest.spyOn(prismaService.cart, "findUnique").mockResolvedValue(cart as any)

                const result = await productService.get_cart(token)

                expect(result).toEqual({
                    data: { 
                        cart: cart,
                        price: price
                    }
                }) 
            })
            it("should not found cart", async () => {
                const token = tokenMock

                jest.spyOn(prismaService.cart, "findUnique").mockResolvedValue(null)

                await expect(productService.get_cart(token)).rejects.toThrow(NotFoundException)
            })
        }) 
    })

    describe("order", () => {
        it("shuld make order", async () => {
            const token = tokenMock
            const cart = CartWithProductsMock
            const id_cart = IdCartMock

            jest.spyOn(prismaService.cart, "findUnique")
                .mockResolvedValueOnce(cart as any)
                .mockResolvedValueOnce(id_cart as any)
             
            jest.spyOn(prismaService, "$transaction").mockImplementation((callback: any) => callback())
            jest.spyOn(prismaService.order, "create").mockResolvedValue({} as any)
            jest.spyOn(prismaService.cartItem, "deleteMany").mockResolvedValue({} as any)
  
            const result = await productService.make_order(token)

            expect(result).toEqual({
                message: "order created, paid him."
            })
        })
        it("should not make order because not found cart", async () => {
            const token = tokenMock

            jest.spyOn(prismaService.cart, "findUnique").mockResolvedValue(null)

            await expect(productService.make_order(token)).rejects.toThrow(NotFoundException)
        })
        it("should not make order because cart is empty", async () => {
            const token = tokenMock
            const cart = CartWithProductsMock
            const id_cart = IdCartMock

            cart.items.pop()

            jest.spyOn(prismaService.cart, "findUnique")
                .mockResolvedValueOnce(cart as any)
                .mockResolvedValueOnce(id_cart as any)

            await expect(productService.make_order(token)).rejects.toThrow(UnprocessableEntityException)
        })
    })
})