import { Controller, Post, Body, UploadedFile, UseInterceptors, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VolcengineService } from './volcengine.service';
import { Response } from 'express';

@Controller('volcengine')
export class VolcengineController {
    constructor(private readonly service: VolcengineService) { }

    @Post('asr')
    @UseInterceptors(FileInterceptor('file'))
    async asr(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            return { error: 'No file uploaded' };
        }
        // file.buffer 是内存中的文件数据
        // 假设小程序录音格式为 mp3 或 wav
        const text = await this.service.asr(file.buffer, 'mp3');
        return { text };
    }

    @Post('tts')
    async tts(@Body('text') text: string, @Res() res: Response) {
        const audioStream = await this.service.tts(text);
        res.setHeader('Content-Type', 'audio/mpeg');
        audioStream.pipe(res);
    }
}
