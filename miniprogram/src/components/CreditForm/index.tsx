import { useState } from 'react'
import { View, Text, Input, Button } from '@tarojs/components'
import { CreditFormData } from '../../utils/creditRiskCheck'
import './index.scss'

interface CreditFormProps {
    onSubmit: (data: CreditFormData) => void
    onCancel: () => void
}

export default function CreditForm({ onSubmit, onCancel }: CreditFormProps) {
    const [formData, setFormData] = useState<CreditFormData>({
        currentOverdue: 0,
        overdueLast6m: 0,
        overdueTotal2y: 0,
        loanBalance: 0,
        guaranteeBalance: 0,
        lastAccountOpenDate: ''
    })

    const updateField = (field: keyof CreditFormData, value: any) => {
        setFormData({ ...formData, [field]: value })
    }

    const handleSubmit = () => {
        onSubmit(formData)
    }

    return (
        <View className='credit-form'>
            <View className='credit-header'>
                <Text className='credit-title'>征信报告关键信息</Text>
                <Text className='credit-subtitle'>请根据您的征信报告填写以下信息</Text>
            </View>

            <View className='credit-fields'>
                <View className='field-item'>
                    <Text className='field-label'>当前逾期金额（元）：</Text>
                    <Input
                        type='digit'
                        className='field-input'
                        value={formData.currentOverdue.toString()}
                        onInput={e => updateField('currentOverdue', parseFloat(e.detail.value) || 0)}
                        placeholder='如无逾期请填0'
                    />
                    <Text className='field-hint'>若当前有逾期将无法申请贷款</Text>
                </View>

                <View className='field-item'>
                    <Text className='field-label'>近6个月逾期次数：</Text>
                    <Input
                        type='number'
                        className='field-input'
                        value={formData.overdueLast6m.toString()}
                        onInput={e => updateField('overdueLast6m', parseInt(e.detail.value) || 0)}
                        placeholder='如无逾期请填0'
                    />
                    <Text className='field-hint'>连续3次及以上将无法申请</Text>
                </View>

                <View className='field-item'>
                    <Text className='field-label'>近2年累计逾期次数：</Text>
                    <Input
                        type='number'
                        className='field-input'
                        value={formData.overdueTotal2y.toString()}
                        onInput={e => updateField('overdueTotal2y', parseInt(e.detail.value) || 0)}
                        placeholder='如无逾期请填0'
                    />
                    <Text className='field-hint'>累计6次及以上将无法申请</Text>
                </View>

                <View className='field-item'>
                    <Text className='field-label'>贷款余额总计（元）：</Text>
                    <Input
                        type='digit'
                        className='field-input'
                        value={formData.loanBalance.toString()}
                        onInput={e => updateField('loanBalance', parseFloat(e.detail.value) || 0)}
                        placeholder='所有贷款余额之和'
                    />
                    <Text className='field-hint'>包括房贷、车贷、消费贷等</Text>
                </View>

                <View className='field-item'>
                    <Text className='field-label'>担保余额总计（元）：</Text>
                    <Input
                        type='digit'
                        className='field-input'
                        value={formData.guaranteeBalance.toString()}
                        onInput={e => updateField('guaranteeBalance', parseFloat(e.detail.value) || 0)}
                        placeholder='如无担保请填0'
                    />
                    <Text className='field-hint'>为他人担保的贷款余额</Text>
                </View>

                <View className='field-item'>
                    <Text className='field-label'>最近开户时间：</Text>
                    <Input
                        type='text'
                        className='field-input'
                        value={formData.lastAccountOpenDate}
                        onInput={e => updateField('lastAccountOpenDate', e.detail.value)}
                        placeholder='格式：2024-01-15'
                    />
                    <Text className='field-hint'>最近一次开设贷款账户的日期</Text>
                </View>
            </View>

            <View className='credit-actions'>
                <Button className='action-btn secondary' onClick={onCancel}>
                    返回
                </Button>
                <Button className='action-btn primary' onClick={handleSubmit}>
                    提交并计算
                </Button>
            </View>

            <View className='credit-notice'>
                <Text className='notice-text'>
                    📋 提示：以上信息将用于贷款额度测算和风控审核，请如实填写。您可以从中国人民银行征信中心官网查询个人征信报告。
                </Text>
            </View>
        </View>
    )
}
