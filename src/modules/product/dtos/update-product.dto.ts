import { IsInt, IsNumber, IsOptional, IsString, Min, MinLength } from "class-validator";
export class UpdateProductDTO {
        @IsString()
        @IsOptional()
        @MinLength(3, { message: "name need contain minimal 3 character" })
        public name?: string
    
        @IsNumber({ maxDecimalPlaces: 2 })
        @IsOptional()
        public price?: number
    
        @IsInt({ message: "stock should be a integer number" })
        @Min(1)
        @IsOptional()
        public stock?: number
    
        @IsString()
        @IsOptional()
        @MinLength(6, { message: "description need contain minimal 6 character" })
        public description?: string
}