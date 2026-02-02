import { Module } from '@nestjs/common';
import { VolcengineController } from './volcengine.controller';
import { VolcengineService } from './volcengine.service';

@Module({
    controllers: [VolcengineController],
    providers: [VolcengineService],
})
export class VolcengineModule { }
