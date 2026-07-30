import { IsInt, IsNotEmpty, IsNumber, IsString, Min, MinLength } from "class-validator";

export class CreateProductDTO {
    @IsString()
    @IsNotEmpty({ message: "name should be not empty" })
    @MinLength(3, { message: "name need contain minimal 3 character" })
    public name!: string

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsNotEmpty({ message: "price should be not empty" })
    public price!: number

    @IsInt({ message: "stock should be a integer number" })
    @Min(1)
    @IsNotEmpty({ message: "stock should be not empty" })
    public stock!: number

    @IsString()
    @IsNotEmpty({ message: "description should be not empty" })
    @MinLength(6, { message: "description need contain minimal 6 character" })
    public description!: string
}