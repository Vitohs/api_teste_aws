import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './modules/app/app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))

  const swgr_config = new DocumentBuilder()
  .setTitle("mercadinho")
  .setDescription("Api feita para desafio da labi, utilizando nestjs para backend em node")
  .setVersion("1.7.1")
  .addBearerAuth()
  .build()

  const document = SwaggerModule.createDocument(app, swgr_config)

  SwaggerModule.setup("doc", app, document)

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
