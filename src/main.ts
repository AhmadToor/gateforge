import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.enableShutdownHooks();
  
  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  console.log(`GateForge running on port ${port}`);
}
void bootstrap();
