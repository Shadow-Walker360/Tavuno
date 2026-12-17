import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthModule } from "./health/health.module.js";
import configuration from "./config/configuration.js";
import { validationSchema } from "./config/validation.schema.js";
import { DatabaseModule } from "./database/database.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
      envFilePath: ".env",
    }),
    DatabaseModule,
    HealthModule,
  ],
})
export class AppModule {}
