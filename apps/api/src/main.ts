import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>("port", 3001);

  app.setGlobalPrefix("api/v1");
  app.enableShutdownHooks();

  await app.listen(port);

  console.log(
    `${configService.get<string>("appName")} running at http://localhost:${port}/api/v1`,
  );
}

void bootstrap();
