import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as FormData from 'form-data';

@Injectable()
export class VolcengineService {
    private readonly logger = new Logger(VolcengineService.name);
    private appKey = process.env.VOLCENGINE_APP_KEY || 'YOUR_APP_KEY';
    private appSecret = process.env.VOLCENGINE_APP_SECRET || 'YOUR_APP_SECRET';

    async asr(audioBuffer: Buffer, audioFormat: string = 'mp3'): Promise<string> {
        // 示例：调用火山引擎一句话识别 API
        // 实际 URL 和签名机制需要参考火山引擎文档
        const url = 'https://openspeech.bytedance.com/api/v1/asr';

        // 这里仅做示例逻辑，实际通常需要签名
        try {
            const formData = new FormData();
            formData.append('audio', audioBuffer, { filename: `audio.${audioFormat}` });
            formData.append('format', audioFormat);

            const response = await axios.post(url, formData, {
                headers: {
                    ...formData.getHeaders(),
                    'Authorization': `Bearer ${this.appKey}` // 伪代码鉴权
                }
            });

            return response.data?.result?.text || '';
        } catch (error) {
            this.logger.error('ASR Error', error);
            throw new Error('ASR Failed');
        }
    }

    async tts(text: string): Promise<any> {
        // 示例：调用火山引擎 TTS
        const url = 'https://openspeech.bytedance.com/api/v1/tts';

        try {
            const response = await axios.post(url, {
                text,
                voice_type: 'BV001_streaming', // 豆包音色ID示例
                encoding: 'mp3'
            }, {
                headers: { 'Authorization': `Bearer ${this.appKey}` },
                responseType: 'stream'
            });

            return response.data;
        } catch (error) {
            this.logger.error('TTS Error', error);
            throw new Error('TTS Failed');
        }
    }
}
