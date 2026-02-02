import { useState } from 'react'
import { View, Text, Input, Button, Picker, Radio, RadioGroup } from '@tarojs/components'
import { calculateSingleLoan } from '../../utils/loanCalculator'
import { calculateLoanWithCredit } from '../../utils/loanCalculatorFull'
import { CreditFormData } from '../../utils/creditRiskCheck'
import LoanResult from '../LoanResult'
import CreditForm from '../CreditForm'
import './index.scss'

interface LoanFormData {
    depositType: string
    isContinuous6m: boolean
    isTalent: boolean
    isTalentABC: boolean
    isPhD: boolean
    isVeteran: boolean
    isSoldier: boolean
    creditScore: number
    balance: number
    is3yNoWithdraw: boolean
    hasMultiChild: boolean
}

interface LoanFormProps {
    onClose?: () => void
}

export default function LoanForm({ onClose }: LoanFormProps) {
    const [formData, setFormData] = useState<LoanFormData>({
        depositType: '',
        isContinuous6m: false,
        isTalent: false,
        isTalentABC: false,
        isPhD: false,
        isVeteran: false,
        isSoldier: false,
        creditScore: 0,
        balance: 0,
        is3yNoWithdraw: false,
        hasMultiChild: false
    })

    const [result, setResult] = useState<any>(null)
    const [showCreditForm, setShowCreditForm] = useState(false)
    const [isDouble, setIsDouble] = useState(false)
    const [secondaryData, setSecondaryData] = useState({
        balance: 0,
        monthlyDeposit: 0,
        depositMonths: 0,
        accountType: '普通公积金账户',
        age: 0
    })

    const depositTypeOptions = ['仅本人缴纳', '仅配偶缴纳', '双方都缴纳']
    const [depositTypeIndex, setDepositTypeIndex] = useState(-1)

    const handleDepositTypeChange = (e: any) => {
        const index = e.detail.value
        setDepositTypeIndex(index)
        setFormData({ ...formData, depositType: depositTypeOptions[index] })
    }

    const updateField = (field: keyof LoanFormData, value: any) => {
        setFormData({ ...formData, [field]: value })
    }

    const handleCalculate = () => {
        if (!formData.depositType || formData.depositType !== '仅本人缴纳') {
            return
        }

        const calculationResult = calculateSingleLoan(formData)
        setResult(calculationResult)
    }

    const handleCreditSubmit = (creditData: CreditFormData) => {
        // 使用完整计算函数（含征信）
        const fullResult = calculateLoanWithCredit(formData, creditData)
        setResult(fullResult)
        setShowCreditForm(false)
    }

    const handleUploadCredit = () => {
        setShowCreditForm(true)
    }

    const handleReset = () => {
        setResult(null)
        setShowCreditForm(false)
        setFormData({
            depositType: '',
            isContinuous6m: false,
            isTalent: false,
            isTalentABC: false,
            isPhD: false,
            isVeteran: false,
            isSoldier: false,
            creditScore: 0,
            balance: 0,
            is3yNoWithdraw: false,
            hasMultiChild: false
        })
        setDepositTypeIndex(-1)
    }

    // 显示征信表单
    if (showCreditForm) {
        return (
            <CreditForm
                onSubmit={handleCreditSubmit}
                onCancel={() => setShowCreditForm(false)}
            />
        )
    }

    // 如果已有结果，显示结果页
    if (result) {
        return (
            <LoanResult
                loanAmountWan={result.loanAmountWan}
                loanAmount={result.loanAmount}
                monthlyPayment={result.monthlyPayment}
                tips={result.tips}
                needCreditReport={result.needCreditReport}
                riskWarnings={result.riskWarnings}
                creditScoreLink={result.creditScoreLink}
                onUploadCredit={result.monthlyPayment ? undefined : handleUploadCredit}
                onReset={handleReset}
            />
        )
    }

    const showSelfQuestions = formData.depositType === '仅本人缴纳' || formData.depositType === '双方都缴纳'

    return (
        <View className='loan-form'>
            <View className='form-header'>
                <Text className='form-title'>公积金贷款额度测算</Text>
                {onClose && (
                    <Button className='close-btn' onClick={onClose}>×</Button>
                )}
            </View>

            {/* 缴纳类型 */}
            <View className='form-item'>
                <Text className='label'>本人及配偶是否正常缴纳公积金：</Text>
                <Picker mode='selector' range={depositTypeOptions} value={depositTypeIndex} onChange={handleDepositTypeChange}>
                    <View className='picker'>
                        {formData.depositType || '请选择'}
                    </View>
                </Picker>
            </View>

            {/* 暂不支持配偶和双职工 */}
            {formData.depositType && formData.depositType !== '仅本人缴纳' && (
                <View className='error-tip'>
                    <Text>暂不支持配偶或双职工计算，请选择"仅本人缴纳"</Text>
                </View>
            )}

            {/* 本人问题集 */}
            {showSelfQuestions && (
                <View className='question-group'>
                    <Text className='group-title'>本人信息</Text>

                    <View className='form-item'>
                        <Text className='label'>公积金缴存是否已连续缴满6个月：</Text>
                        <RadioGroup onChange={e => updateField('isContinuous6m', e.detail.value === '是')}>
                            <Radio value='是' checked={formData.isContinuous6m}>是</Radio>
                            <Radio value='否' checked={!formData.isContinuous6m}>否</Radio>
                        </RadioGroup>
                    </View>

                    {!formData.isContinuous6m && formData.depositType && (
                        <View className='error-tip'>
                            <Text>根据相关政策，公积金贷款需连续缴满6个月及以上方可申请</Text>
                        </View>
                    )}

                    {formData.isContinuous6m && (
                        <>
                            <View className='form-item'>
                                <Text className='label'>是否是高层次人才：</Text>
                                <RadioGroup onChange={e => updateField('isTalent', e.detail.value === '是')}>
                                    <Radio value='是' checked={formData.isTalent}>是</Radio>
                                    <Radio value='否' checked={!formData.isTalent}>否</Radio>
                                </RadioGroup>
                            </View>

                            {formData.isTalent && (
                                <>
                                    <View className='form-item'>
                                        <Text className='label'>是否为人才办认定的A/B/C类高层次人才：</Text>
                                        <RadioGroup onChange={e => updateField('isTalentABC', e.detail.value === '是')}>
                                            <Radio value='是' checked={formData.isTalentABC}>是</Radio>
                                            <Radio value='否' checked={!formData.isTalentABC}>否</Radio>
                                        </RadioGroup>
                                    </View>

                                    {!formData.isTalentABC && (
                                        <View className='form-item'>
                                            <Text className='label'>是否为全日制博士学位：</Text>
                                            <RadioGroup onChange={e => updateField('isPhD', e.detail.value === '是')}>
                                                <Radio value='是' checked={formData.isPhD}>是</Radio>
                                                <Radio value='否' checked={!formData.isPhD}>否</Radio>
                                            </RadioGroup>
                                        </View>
                                    )}
                                </>
                            )}

                            <View className='form-item'>
                                <Text className='label'>是否退役军人：</Text>
                                <RadioGroup onChange={e => updateField('isVeteran', e.detail.value === '是')}>
                                    <Radio value='是' checked={formData.isVeteran}>是</Radio>
                                    <Radio value='否' checked={!formData.isVeteran}>否</Radio>
                                </RadioGroup>
                            </View>

                            <View className='form-item'>
                                <Text className='label'>是否是在职军官、士官：</Text>
                                <RadioGroup onChange={e => updateField('isSoldier', e.detail.value === '是')}>
                                    <Radio value='是' checked={formData.isSoldier}>是</Radio>
                                    <Radio value='否' checked={!formData.isSoldier}>否</Radio>
                                </RadioGroup>
                            </View>

                            <View className='form-item'>
                                <Text className='label'>信用分多少{formData.isSoldier ? '（现役军人填0）' : ''}：</Text>
                                <Input
                                    type='number'
                                    className='input-field'
                                    value={formData.creditScore.toString()}
                                    onInput={e => updateField('creditScore', parseInt(e.detail.value) || 0)}
                                    placeholder='请输入信用分'
                                />
                            </View>

                            <View className='form-item'>
                                <Text className='label'>公积金目前账户余额（元）：</Text>
                                <Input
                                    type='digit'
                                    className='input-field'
                                    value={formData.balance.toString()}
                                    onInput={e => updateField('balance', parseFloat(e.detail.value) || 0)}
                                    placeholder='请输入账户余额'
                                />
                            </View>

                            <View className='form-item'>
                                <Text className='label'>公积金是否连续缴满3年，且三年内未提取：</Text>
                                <RadioGroup onChange={e => updateField('is3yNoWithdraw', e.detail.value === '是')}>
                                    <Radio value='是' checked={formData.is3yNoWithdraw}>是</Radio>
                                    <Radio value='否' checked={!formData.is3yNoWithdraw}>否</Radio>
                                </RadioGroup>
                            </View>

                            <View className='form-item'>
                                <Text className='label'>是否有二孩及三孩（需同一父母所生，且二孩2016年1月1日以后出生、三孩2021年5月31日以后出生）：</Text>
                                <RadioGroup onChange={e => updateField('hasMultiChild', e.detail.value === '是')}>
                                    <Radio value='是' checked={formData.hasMultiChild}>是</Radio>
                                    <Radio value='否' checked={!formData.hasMultiChild}>否</Radio>
                                </RadioGroup>
                            </View>
                        </>
                    )}
                </View>
            )}

            {/* 提交按钮 */}
            {formData.depositType === '仅本人缴纳' && formData.isContinuous6m && (
                <Button className='submit-btn' onClick={handleCalculate}>
                    计算可贷额度
                </Button>
            )}
        </View>
    )
}
