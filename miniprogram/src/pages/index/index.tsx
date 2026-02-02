import { useState } from 'react'
import { View, Text, Input, Button, ScrollView, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { sendMessage, uploadFile } from '../../services/dify'
import MarkdownViewer from '../../components/MarkdownViewer'
import LoanForm from '../../components/LoanForm'
import './index.scss'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    files?: Array<{ id: string, url: string, type: 'image' | 'audio' }>
}

export default function Index() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: '您好，我是小易！请问您想咨询公积金什么问题呢？'
        }
    ])
    const [inputText, setInputText] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [conversationId, setConversationId] = useState('')
    const [showNav, setShowNav] = useState(true)
    const [showLoanForm, setShowLoanForm] = useState(false)
    const [isRecording, setIsRecording] = useState(false)
    const [recorderManager] = useState(() => Taro.getRecorderManager())

    const handleSend = async (content: string = inputText, files: any[] = [], retryCount = 0) => {
        if ((!content.trim() && files.length === 0) || isLoading) return

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: content,
            files: files.map(f => ({ id: f.id, url: f.tempFilePath || f.url, type: 'image' }))
        }

        setMessages(prev => [...prev, userMsg])
        setInputText('')
        setIsLoading(true)
        setShowNav(false) // 对话开始后隐藏导航

        try {
            const apiFiles = files.map(f => ({ id: f.id }))
            const res: any = await sendMessage(userMsg.content, {}, conversationId, apiFiles)

            if (res && res.answer) {
                setConversationId(res.conversation_id)
                const botMsg: Message = {
                    id: Date.now().toString() + '_bot',
                    role: 'assistant',
                    content: res.answer
                }
                setMessages(prev => [...prev, botMsg])
            }
        } catch (err: any) {
            console.error('发送消息失败', err)

            if (retryCount < 3) {
                // 自动重试3次，指数退避
                await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, retryCount)))
                return handleSend(content, files, retryCount + 1)
            }

            // 3次重试都失败，显示友好错误
            Taro.showModal({
                title: '发送失败',
                content: '网络连接异常，请检查网络后重试',
                confirmText: '重试',
                cancelText: '取消',
                success: (res) => {
                    if (res.confirm) {
                        handleSend(content, files, 0)
                    }
                }
            })
        } finally {
            setIsLoading(false)
        }
    }

    // 语音输入处理
    const handleVoiceInput = async () => {
        if (isRecording) {
            // 停止录音
            recorderManager.stop()
            setIsRecording(false)
        } else {
            // 开始录音
            try {
                // 请求录音权限
                const authRes = await Taro.getSetting()
                if (!authRes.authSetting['scope.record']) {
                    await Taro.authorize({ scope: 'scope.record' })
                }

                // 配置录音参数
                recorderManager.start({
                    duration: 60000, // 最长60秒
                    sampleRate: 16000,
                    numberOfChannels: 1,
                    encodeBitRate: 48000,
                    format: 'mp3'
                })

                setIsRecording(true)

                // 录音结束处理
                recorderManager.onStop(async (res: any) => {
                    const { tempFilePath } = res

                    try {
                        // 上传音频文件到Dify
                        const file = await uploadFile(tempFilePath, 'audio')

                        // 发送消息（附带音频）
                        const userMsg: Message = {
                            id: Date.now().toString(),
                            role: 'user',
                            content: '[语音消息]',
                            files: [file]
                        }

                        setMessages(prev => [...prev, userMsg])
                        setIsLoading(true)
                        setShowNav(false)

                        const response = await sendMessage('[语音消息]', {}, conversationId, [file])

                        if (response.conversation_id) {
                            setConversationId(response.conversation_id)
                        }

                        const assistantMsg: Message = {
                            id: response.message_id || Date.now().toString(),
                            role: 'assistant',
                            content: response.answer
                        }

                        setMessages(prev => [...prev, assistantMsg])
                    } catch (err: any) {
                        Taro.showToast({
                            title: '语音识别失败',
                            icon: 'none'
                        })
                        console.error(err)
                    } finally {
                        setIsLoading(false)
                    }
                })

                // 录音错误处理
                recorderManager.onError((err: any) => {
                    console.error('录音错误', err)
                    setIsRecording(false)
                    Taro.showToast({
                        title: '录音失败',
                        icon: 'none'
                    })
                })
            } catch (err: any) {
                console.error('录音授权失败', err)
                Taro.showToast({
                    title: '请授权录音权限',
                    icon: 'none'
                })
            }
        }
    }

    const handleNavClick = (category: string) => {
        if (category === 'loan') {
            // 点击贷款，显示表单
            setShowNav(false)
            setShowLoanForm(true)
        } else {
            // 其他导航，发送消息
            const navTexts: Record<string, string> = {
                'collect': '我想了解归集（缴存）相关问题',
                'withdraw': '我想了解提取相关问题',
                'other': '我有其他问题想咨询'
            }
            handleSend(navTexts[category] || category)
        }
    }

    const handlePlusClick = () => {
        Taro.showActionSheet({
            itemList: ['选择图片', '语音输入（即将上线）'],
            success: async (res) => {
                if (res.tapIndex === 0) {
                    handleImageUpload()
                } else if (res.tapIndex === 1) {
                    Taro.showToast({ title: '语音功能即将上线', icon: 'none' })
                }
            }
        })
    }

    const handleImageUpload = async () => {
        try {
            const res = await Taro.chooseMedia({
                count: 1,
                mediaType: ['image'],


                sourceType: ['album', 'camera']
            })

            if (res.tempFiles.length > 0) {
                const tempFile = res.tempFiles[0]
                Taro.showLoading({ title: '上传中...' })

                const uploaded = await uploadFile(tempFile.tempFilePath, 'wechat-user')
                Taro.hideLoading()

                handleSend("请帮我分析这张图片", [{ id: uploaded.id, tempFilePath: tempFile.tempFilePath }])
            }
        } catch (err) {
            Taro.hideLoading()
            console.error(err)
        }
    }

    return (
        <View className='chat-container'>
            <ScrollView
                scrollY
                className='message-list'
                scrollIntoView={`msg-${messages[messages.length - 1].id}`}
            >
                {/* 欢迎语和导航 */}
                {showNav && (
                    <View className='welcome-section'>
                        <View className='welcome-header'>
                            <View className='greeting'>
                                <Text className='title'>您好~ ✨</Text>
                                <Text className='subtitle'>愿您公积金无忧心情佳</Text>
                            </View>
                            <View className='welcome-illustration'>
                                <Image
                                    src='C:/Users/11621/.gemini/antigravity/brain/6134a72e-6f54-4dfa-9139-d37596816f43/provident_fund_icon_1769794698281.png'
                                    mode='aspectFit'
                                    style={{ width: '100%', height: '100%' }}
                                />
                            </View>
                        </View>

                        <View className='nav-grid'>
                            <View className='nav-item' onClick={() => handleNavClick('collect')}>
                                <View className='nav-icon icon-collect'>💰</View>
                                <Text className='nav-text'>归集（缴存）</Text>
                            </View>
                            <View className='nav-item' onClick={() => handleNavClick('withdraw')}>
                                <View className='nav-icon icon-withdraw'>📤</View>
                                <Text className='nav-text'>提取</Text>
                            </View>
                            <View className='nav-item' onClick={() => handleNavClick('loan')}>
                                <View className='nav-icon icon-loan'>🏠</View>
                                <Text className='nav-text'>贷款</Text>
                            </View>
                            <View className='nav-item' onClick={() => handleNavClick('other')}>
                                <View className='nav-icon icon-other'>💬</View>
                                <Text className='nav-text'>其他问题</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* 贷款表单 */}
                {showLoanForm && (
                    <LoanForm onClose={() => setShowLoanForm(false)} />
                )}

                {/* 对话历史 */}
                {messages.filter(m => m.id !== 'welcome' || !showNav).map(msg => (
                    <View key={msg.id} id={`msg-${msg.id}`} className={`message-row ${msg.role}`}>
                        <View className='bubble'>
                            {msg.files && msg.files.map(f => (
                                <Image key={f.id} src={f.url} mode='widthFix' style={{ width: '100%', marginBottom: 10, borderRadius: 8 }} />
                            ))}
                            <MarkdownViewer content={msg.content} />
                        </View>
                    </View>
                ))}
                {isLoading && (
                    <View className='message-row assistant'>
                        <View className='bubble typing'>
                            <Text>...</Text>
                        </View>
                    </View>
                )}

                {/* 底部占位 */}
                <View style={{ height: 100 }}></View>
            </ScrollView>

            <View className='input-area'>
                <Button
                    className={`voice-btn ${isRecording ? 'recording' : ''}`}
                    onClick={handleVoiceInput}
                >
                    {isRecording ? '⏸' : '🎤'}
                </Button>
                <Button className='plus-btn' onClick={handlePlusClick}>+</Button>
                <Input
                    className='input-box'
                    value={inputText}
                    onInput={e => setInputText(e.detail.value)}
                    confirmType='send'
                    onConfirm={() => handleSend()}
                    placeholder={isRecording ? '录音中...' : '发送消息或上传图片...'}
                />
                <Button className='send-btn' onClick={() => handleSend()} disabled={isLoading}>
                    发送
                </Button>
            </View>
        </View>
    )
}
