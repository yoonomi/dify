import { Controller, Post, Body, UseInterceptors, UploadedFile, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DifyService } from './dify.service';
import { Response } from 'express';

@Controller('dify')
export class DifyController {
    constructor(private readonly difyService: DifyService) { }

    @Post('chat')
    @UseInterceptors(FileInterceptor('file'))
    async chat(
        @Body() body: { query: string; user_id: string; inputs: string }, // inputs might be JSON string
        @UploadedFile() file: Express.Multer.File,
        @Res() res: Response
    ) {
        const { query, user_id, inputs } = body;
        let parsedInputs = {};
        try {
            parsedInputs = typeof inputs === 'string' ? JSON.parse(inputs) : inputs;
        } catch (e) { }

        // Handle file if present
        const files = [];
        if (file) {
            // Prepare file for Dify (might need upload first)
            // For phase 1, we assume we might just pass it or log it
            // this.difyService.uploadFile(file, user_id)...
        }

        try {
            const response = await this.difyService.sendMessage(parsedInputs, query, user_id, files);

            // If streaming, pipe response to res
            // Implementation depends on sdk return type (Axios stream vs basic promise)
            // Assuming standard axios stream:

            res.setHeader('Content-Type', 'text/plain'); // or text/event-stream
            if (response && response.data && typeof response.data.pipe === 'function') {
                response.data.pipe(res);
            } else {
                res.json(response.data);
            }

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
