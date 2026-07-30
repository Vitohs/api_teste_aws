import { registerAs } from "@nestjs/config"
import 'dotenv/config';

export default registerAs("jwt", ()=> {
    return {
        secret: process.env.JWT_SECRET,
        ttl: process.env.JWT_TTL as "1h"
    }
})