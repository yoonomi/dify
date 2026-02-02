import { calculateSingleLoan } from './loanCalculator'
import { checkCreditRisk, CreditFormData } from './creditRiskCheck'

interface LoanFormData {
    isContinuous6m: boolean
    balance: number
    creditScore: number
    is3yNoWithdraw: boolean
    hasMultiChild: boolean
    isTalentABC: boolean
    isPhD: boolean
    isVeteran: boolean
    isSoldier: boolean
}

/**
 * 完整贷款额度计算（含征信数据）
 */
export function calculateLoanWithCredit(
    formData: LoanFormData,
    creditData: CreditFormData
): {
    loanAmountWan: number
    loanAmount: number
    monthlyPayment: number
    tips: string
    riskWarnings: string[]
    canLoan: boolean
} {
    // 1. 风控检测
    const riskCheck = checkCreditRisk(creditData)

    if (!riskCheck.canLoan) {
        return {
            loanAmountWan: 0,
            loanAmount: 0,
            monthlyPayment: 0,
            tips: riskCheck.reasons.join('；'),
            riskWarnings: riskCheck.reasons,
            canLoan: false
        }
    }

    // 2. 基础额度计算（复用阶段二逻辑）
    const baseResult = calculateSingleLoan(formData)

    // 如果基础额度为0（不满足缴存条件），直接返回
    if (baseResult.loanAmountWan === 0) {
        return {
            loanAmountWan: 0,
            loanAmount: 0,
            monthlyPayment: 0,
            tips: baseResult.tips,
            riskWarnings: [],
            canLoan: false
        }
    }

    // 3. 月供能力计算
    // 假设：缴存基数 = 余额 / (缴存比例12% * 缴存月数)
    // 简化计算：月收入 ≈ 余额 * 0.12（假设1个月的缴存）
    const estimatedMonthlyIncome = formData.balance * 0.12

    // 现有贷款月供估算（假设贷款期限25年，年利率4.5%）
    const existingMonthlyPayment = (
        creditData.loanBalance * 0.0055 +        // 贷款月供系数
        creditData.guaranteeBalance * 0.003      // 担保月供系数（通常较低）
    )

    // 4. 月供能力限制（月供/收入 <= 50%）
    const maxAllowedMonthlyPayment = estimatedMonthlyIncome * 0.5
    const availableMonthlyPayment = maxAllowedMonthlyPayment - existingMonthlyPayment

    // 如果现有月供已超过收入50%，无法贷款
    if (availableMonthlyPayment <= 0) {
        return {
            loanAmountWan: 0,
            loanAmount: 0,
            monthlyPayment: 0,
            tips: '根据您的征信报告，现有贷款月供已超过月收入的50%，暂不符合公积金贷款条件。建议先结清部分贷款后再申请。',
            riskWarnings: ['现有贷款负担过重'],
            canLoan: false
        }
    }

    // 5. 根据月供能力倒推最大可贷额度
    // 公式：贷款额度 = 月供 / 月供系数
    // 公积金贷款月供系数（25年，4.5%）≈ 0.0055
    const maxLoanByIncome = availableMonthlyPayment / 0.0055

    // 6. 取基础额度、月供能力的较小值
    const baseAmount = baseResult.loanAmountWan * 10000
    const finalLoan = Math.min(baseAmount, maxLoanByIncome)
    const finalLoanWan = Math.floor(finalLoan / 10000)

    // 7. 计算月供
    const finalMonthlyPayment = finalLoan * 0.0055

    // 8. 生成说明文案
    let tips = ''

    if (finalLoanWan < baseResult.loanAmountWan) {
        tips = `综合您的公积金缴存情况、信用记录和还款能力，您的最终可贷额度为${finalLoanWan}万元（基于月供能力调整后）。您现有贷款余额${Math.floor(creditData.loanBalance / 10000)}万元，担保余额${Math.floor(creditData.guaranteeBalance / 10000)}万元，月供约${Math.floor(existingMonthlyPayment)}元。`
    } else {
        tips = `综合您的公积金缴存情况、信用记录和还款能力，您的最终可贷额度为${finalLoanWan}万元。您的信用记录良好，还款能力充足。`
    }

    // 添加风控警告
    if (riskCheck.reasons.length > 0) {
        tips += ` 温馨提示：${riskCheck.reasons.join('；')}`
    }

    return {
        loanAmountWan: finalLoanWan,
        loanAmount: finalLoan,
        monthlyPayment: finalMonthlyPayment,
        tips,
        riskWarnings: riskCheck.reasons,
        canLoan: true
    }
}
