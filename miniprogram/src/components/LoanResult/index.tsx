import { View, Text, Button } from '@tarojs/components'
import { useState, useEffect } from 'react'
import './index.scss'

interface LoanResultProps {
    loanAmountWan: number
    loanAmount: number
    monthlyPayment?: number
    tips: string
    needCreditReport: boolean
    riskWarnings?: string[]
    creditScoreLink?: string
    onUploadCredit?: () => void
    onReset: () => void
}

export default function LoanResult({
    loanAmountWan,
    monthlyPayment,
    tips,
    riskWarnings,
    creditScoreLink,
    onUploadCredit,
    onReset
}: LoanResultProps) {
    const hasWarnings = riskWarnings && riskWarnings.length > 0
    const [displayAmount, setDisplayAmount] = useState(0)
    const [isAnimating, setIsAnimating] = useState(true)

    // 额度数字滚动动画
    useEffect(() => {
        setIsAnimating(true)
        let startTime: number | null = null
        const duration = 1200 // 1.2秒
        const start = 0
        const end = loanAmountWan

        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime
            const elapsed = currentTime - startTime
            const progress = Math.min(elapsed / duration, 1)

            // easeOutCubic缓动函数
            const easeProgress = 1 - Math.pow(1 - progress, 3)
            const current = start + (end - start) * easeProgress

            setDisplayAmount(Math.floor(current * 10) / 10)

            if (progress < 1) {
                requestAnimationFrame(animate)
            } else {
                setIsAnimating(false)
            }
        }

        requestAnimationFrame(animate)
    }, [loanAmountWan])

    return (
        <View className='loan-result'>
            <View className='result-header'>
                <Text className='result-title'>{monthlyPayment ? '最终可贷额度' : '预估可贷额度'}</Text>
            </View>

            <View className='result-amount'>
                <Text className={`amount-number ${!isAnimating ? 'highlight' : ''}`}>
                    {displayAmount}
                </Text>
                <Text className='amount-unit'>万元</Text>
            </View>

            {monthlyPayment && monthlyPayment > 0 && (
                <View className='monthly-payment'>
                    <Text className='payment-label'>预估月供：</Text>
                    <Text className='payment-value'>{Math.floor(monthlyPayment)}元/月</Text>
                </View>
            )}

            {hasWarnings && (
                <View className='risk-warnings'>
                    {riskWarnings!.map((warning, index) => (
                        <View key={index} className='warning-item'>
                            <Text className='warning-icon'>⚠️</Text>
                            <Text className='warning-text'>{warning}</Text>
                        </View>
                    ))}
                </View>
            )}

            <View className='result-tips'>
                <Text className='tips-text'>{tips}</Text>
            </View>

            {creditScoreLink && (
                <View className='link-section'>
                    <Text className='link-label'>信用分提升指南：</Text>
                    <Text className='link-url'>{creditScoreLink}</Text>
                </View>
            )}

            <View className='result-actions'>
                {onUploadCredit && !monthlyPayment && (
                    <Button className='action-btn primary' onClick={onUploadCredit}>
                        上传征信报告（获取精准额度）
                    </Button>
                )}
                <Button className='action-btn secondary' onClick={onReset}>
                    重新测算
                </Button>
            </View>
        </View>
    )
}
