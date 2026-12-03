import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = Number(process.env.PORT) || 3002;
  await app.listen(port);
  console.log(`Lab 10 PostgreSQL E-commerce API running at http://localhost:${port}/api`);
}

void bootstrap();
