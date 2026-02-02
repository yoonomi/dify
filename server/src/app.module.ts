import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DifyModule } from './modules/dify/dify.module';
import { VolcengineModule } from './modules/volcengine/volcengine.module';

@Module({
  imports: [DifyModule, VolcengineModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
