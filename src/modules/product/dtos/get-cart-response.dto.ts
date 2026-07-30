export class GetCartResponseDTO {
    public data!: {
        cart: {
            items: {
                product: {
                    id: number
                    name: string
                    price: number
                }
                quantity: number
            }[]
        }
        price: number
    }
}