import Taro from '@tarojs/taro'

const DIFY_API_URL = 'https://api.dify.ai/v1'
const API_KEY = 'YOUR_DIFY_APP_KEY' // Replace with user's key

export const uploadFile = async (filePath: string, user: string) => {
    try {
        const res = await Taro.uploadFile({
            url: `${DIFY_API_URL}/files/upload`,
            filePath,
            name: 'file',
            header: {
                'Authorization': `Bearer ${API_KEY}`
            },
            formData: {
                user
            }
        })

        if (res.statusCode !== 201 && res.statusCode !== 200) {
            throw new Error(`Upload failed: ${res.data}`)
        }

        return JSON.parse(res.data)
    } catch (error) {
        console.error('Dify Upload Error:', error)
        throw error
    }
}

export const sendMessage = async (query: string, inputs: any = {}, conversationId: string = '', files: any[] = []) => {
    try {
        // Construct request body
        const data: any = {
            inputs,
            query,
            response_mode: 'blocking',
            conversation_id: conversationId,
            user: 'wechat-user'
        }

        if (files && files.length > 0) {
            data.files = files.map(f => ({
                type: 'image', // Currently default to image
                transfer_method: 'local_file',
                upload_file_id: f.id
            }))
        }

        const response = await Taro.request({
            url: `${DIFY_API_URL}/chat-messages`,
            method: 'POST',
            header: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            data
        })

        return response.data
    } catch (error) {
        console.error('Dify API Error:', error)
        throw error
    }
}
