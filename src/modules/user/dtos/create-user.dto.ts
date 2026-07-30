import { IsBoolean, IsEmail, IsOptional, IsString, IsStrongPassword, MinLength } from "class-validator"

export class CreateUserDTO {
    @IsString()
    @MinLength(3, { message: "please, this field need minimal 3 character." })
    public name!: string

    @IsEmail({ }, { message: "this is not a email." })
    public email!: string

    @IsStrongPassword(
        { minLength: 8, minLowercase: 1, minSymbols: 1, minUppercase: 1, minNumbers: 1 }, 
        { message: "your password need contain minimal: 8 character, 1 symbol, 1 number, 1 lower character, 1 upper character" }
    )
    public password!: string

    @IsOptional()
    @IsBoolean()
    public active!: boolean
}