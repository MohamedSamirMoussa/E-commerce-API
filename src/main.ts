import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { UnifiedResponseInterceptor } from './Common/index';
import { AppModule, ObserveInstrument } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalInterceptors(new UnifiedResponseInterceptor())
  await app.listen(Number(process.env.PORT), () => {
    console.log(`Server is running on PORT:: ${process.env.PORT}`);
  });
}
void bootstrap();
