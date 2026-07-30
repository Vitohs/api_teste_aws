import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class LoginDTO {
    @IsEmail({}, { message: "this is not a email." })
    public email!: string

    @IsString()
    @IsNotEmpty()
    public password!: string
}