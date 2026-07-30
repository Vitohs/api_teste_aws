import { Decimal } from "@prisma/client/runtime/client"
export const CartWithProductsMock = {
    items: [
        {
            product: {
                name: "bolsa cara",
                id: 1,
                price: new Decimal(67.67)
            },
            quantity: 157
        }
    ]
}