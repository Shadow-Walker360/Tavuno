import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { SessionModule } from "./sessions/session.module.js";

@Module({
    imports: [SessionModule],
    controllers: [AuthController],
    providers: [AuthService],
})

export class AuthModule {}