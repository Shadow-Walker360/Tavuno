
import cookieParser from "cookie-parser";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Parse incoming cookies so authentication endpoints can read session tokens.
  app.use(cookieParser());

  const configService = app.get(ConfigService);
  const port = configService.get<number>("port", 3001);
  const webOrigin = configService.getOrThrow<string>("webOrigin");

  // Restrict credentialed browser requests to the configured frontend.
  app.enableCors({
    origin: webOrigin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  app.setGlobalPrefix("api/v1");
  app.enableShutdownHooks();

  await app.listen(port);

  console.log(
    `${configService.get<string>("appName")} running at http://localhost:${port}/api/v1`,
  );
}

void bootstrap();
