import { IsInt, IsNotEmpty, Min } from "class-validator";

export class ProductToCartDTO {
    @IsInt()
    @IsNotEmpty()
    public id_product!: number

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    public quantity!: number
}