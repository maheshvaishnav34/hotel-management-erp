import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { APP_CONSTANTS } from '@hotel/config';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap() {
  const app = configureApp(await NestFactory.create(AppModule));
  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  Logger.log(
    `API running on http://localhost:${port}/${APP_CONSTANTS.API_PREFIX}`,
    'Bootstrap',
  );
}

void bootstrap();
