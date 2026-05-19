import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // 使用配置文件中的 API 前缀
  const apiPrefix = configService.get('API_PREFIX');
  app.setGlobalPrefix(apiPrefix);

  // console.log(`当前环境: ${configService.get('NODE_ENV')}`);
  // console.log(`API 前缀设置为: ${apiPrefix}`);
  await app.listen(3000, '0.0.0.0');
}
bootstrap();
