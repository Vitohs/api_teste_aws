export class CreateProductResponseDTO {
    public message!: string
    public data!: {
        description: string
        name: string
        price: number
        stock: number
    }
}