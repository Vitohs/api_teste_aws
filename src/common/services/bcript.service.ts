import { Injectable } from "@nestjs/common";
import { hashService } from "./hashing.service.js";
import bcrypt from "bcryptjs";

@Injectable()
export class bcriptService extends hashService {
    async hash(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(12)
        return bcrypt.hash(password, salt)
    }

    async compare(password: string, passwordHash: string): Promise<boolean> {
        return bcrypt.compare(password, passwordHash)
    }
}