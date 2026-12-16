import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //Version  all API endpoints consisitenly.
  app.setGlobalPrefix("api/v1");

  //Allow gracefull application shutdown.
  app.enableShutdownHooks();

  const port = process.env.PORT ?? 3001;

  await app.listen(port);

  console.log(`Tavuno API running at htt://localhost:${port}/api/v1`);
}

bootstrap();
