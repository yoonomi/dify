import { Injectable, Logger } from '@nestjs/common';
import { ChatClient } from 'dify-node-sdk';

@Injectable()
export class DifyService {
  private chatClient: ChatClient;
  private readonly logger = new Logger(DifyService.name);

  constructor() {
    // 实际开发中应从 ConfigService 获取
    const apiKey = process.env.DIFY_APP_KEY || 'YOUR_DIFY_APP_KEY';
    const baseUrl = process.env.DIFY_API_URL || 'https://api.dify.ai/v1';

    this.chatClient = new ChatClient(apiKey, baseUrl);
  }

  async sendMessage(inputs: Record<string, any>, query: string, userId: string, files?: any[]) {
    try {
      this.logger.log(`Sending message to Dify for user ${userId}`);
      
      // 注意：这里需要根据实际 SDK 的签名调整
      // 假设 SDK 支持 (inputs, query, user, stream, conversation_id, files)
      // 如果 SDK 不支持直接传文件对象，可能需要先上传文件获取 ID
      
      const response = await this.chatClient.sendMessage(
        inputs,
        query,
        userId,
        true, // stream
        null, // conversation_id (start new or pass from client)
        files // files if supported, otherwise handle upload separately
      );
      return response;
    } catch (error) {
      this.logger.error('Error sending message to Dify', error);
      throw error;
    }
  }

  // Helper for file upload if needed separate
  async uploadFile(file: Express.Multer.File, user: string) {
    // Implement file upload to Dify if the SDK exposes it or use raw axios
    // const res = await this.chatClient.fileUpload(file);
    // return res;
    return null; 
  }
}
