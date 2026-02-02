export interface CreditFormData {
    currentOverdue: number      // 当前逾期金额
    overdueLast6m: number       // 近6个月逾期次数
    overdueTotal2y: number      // 近2年累计逾期次数
    loanBalance: number         // 贷款余额总计
    guaranteeBalance: number    // 担保余额总计
    lastAccountOpenDate: string // 最近开户时间（YYYY-MM-DD）
}

/**
 * 征信风控检测
 */
export function checkCreditRisk(creditData: CreditFormData): {
    canLoan: boolean
    riskLevel: 'safe' | 'warning' | 'reject'
    reasons: string[]
} {
    const reasons: string[] = []

    // 1. 当前逾期检测（一票否决）
    if (creditData.cu                                                                                                                                                            rrentOverdue > 0) {
        return {
            canLoan: false,
            riskLevel: 'reject',
            reasons: ['您当前有逾期未还记录，暂不符合公积金贷款条件，请先结清逾期款项']
        }
    }

    // 2. 近6个月连续逾期3次（一票否决）
    if (creditData.overdueLast6m >= 3) {
        return {
            canLoan: false,
            riskLevel: 'reject',
            reasons: ['近6个月内连续逾期3次，暂不符合公积金贷款条件']
        }
    }

    // 3. 近2年累计逾期6次及以上（一票否决）
    if (creditData.overdueTotal2y >= 6) {
        return {
            canLoan: false,
            riskLevel: 'reject',
            reasons: ['近2年累计逾期6次及以上，暂不符合公积金贷款条件']
        }
    }

    // 4. 少量逾期记录（警告）
    if (creditData.overdueTotal2y > 0 && creditData.overdueTotal2y < 6) {
        reasons.push(`近2年内有${creditData.overdueTotal2y}次逾期记录，建议保持良好信用记录`)
    }

    // 5. 近期开户检测（6个月内）
    if (creditData.lastAccountOpenDate) {
        const lastOpen = new Date(creditData.lastAccountOpenDate)
        const sixMonthsAgo = new Date()
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

        if (lastOpen > sixMonthsAgo) {
            reasons.push('您近6个月内有新开贷款账户，可能影响额度审批，但不影响申请资格')
        }
    }

    return {
        canLoan: true,
        riskLevel: reasons.length > 0 ? 'warning' : 'safe',
        reasons
    }
}
