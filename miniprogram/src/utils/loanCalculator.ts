/**
 * 单职工公积金贷款额度计算
 */
export function calculateSingleLoan(data: {
    isContinuous6m: boolean
    balance: number
    creditScore: number
    is3yNoWithdraw: boolean
    hasMultiChild: boolean
    isTalentABC: boolean
    isPhD: boolean
    isVeteran: boolean
    isSoldier: boolean
}): {
    loanAmountWan: number
    loanAmount: number
    tips: string
    needCreditReport: boolean
    suggest45k?: boolean
    creditScoreLink?: string
} {
    const {
        isContinuous6m,
        balance,
        creditScore,
        is3yNoWithdraw,
        hasMultiChild,
        isTalentABC,
        isPhD,
        isVeteran,
        isSoldier
    } = data

    // 1. 必须连续缴满6个月
    if (!isContinuous6m) {
        return {
            loanAmountWan: 0,
            loanAmount: 0,
            tips: '根据相关政策，公积金贷款需连续缴满6个月及以上方可申请。',
            needCreditReport: false
        }
    }

    // 2. 高层次人才ABC类：全额
    if (isTalentABC) {
        return {
            loanAmountWan: 999,
            loanAmount: 9990000,
            tips: '根据公积金相关政策，您公积金可贷额度为您实际房屋价值扣除首付款后剩余金额的全额。较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。',
            needCreditReport: true
        }
    }

    // 3. 全日制博士：180万
    if (isPhD) {
        return {
            loanAmountWan: 180,
            loanAmount: 1800000,
            tips: '根据公积金相关政策，您公积金可贷额度为180万元（若您房屋价值扣除首付款后，低于180万元，则按实际金额作为您的贷款额度）。较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。',
            needCreditReport: true
        }
    }

    // 4. 账户余额 < 4.5万：余额*20倍（不考虑上浮）
    if (balance < 45000) {
        const baseAmount = balance * 20
        const baseAmountWan = Math.floor(baseAmount / 10000)
        return {
            loanAmountWan: baseAmountWan,
            loanAmount: baseAmountWan * 10000,
            tips: `根据公积金相关政策，您的账户余额未达到最低要求（4.5万元），无法根据信用分及别的条件进行上浮，您的公积金可贷额度为${baseAmountWan}万元，建议您可以将余额达到4.5万元后，根据别的上浮条件及当时的政策再算可贷额度。`,
            needCreditReport: true,
            suggest45k: true
        }
    }

    // 5. 现役军人：120万（固定）
    if (isSoldier) {
        return {
            loanAmountWan: 120,
            loanAmount: 1200000,
            tips: '根据公积金现役军人上浮政策，您公积金可贷额度为120万元。感谢您的坚守与奉献，换来了山河无恙、国泰民安，小易向您致敬。较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。',
            needCreditReport: true
        }
    }

    // ========== 余额 >= 4.5万的计算逻辑 ==========

    // 基础额度：90万
    let baseLoan = 90

    // 信用分上浮
    let creditBonus = 0
    let creditTip = ''
    if (creditScore >= 111) {
        creditBonus = 30
        creditTip = '您的信用分已达到最高可上浮标准'
    } else if (creditScore >= 108) {
        creditBonus = 20
        creditTip = '您的信用分未达到最高可上浮标准（111分及以上）'
    } else if (creditScore >= 105) {
        creditBonus = 10
        creditTip = '您的信用分未达到最高可上浮标准（111分及以上）'
    } else {
        creditTip = '您的信用分未达到105分的上浮要求'
    }

    // 连续3年未提取上浮
    const threeYearBonus = (is3yNoWithdraw && creditScore >= 105) ? 10 : 0

    // 多子女家庭基础额度
    if (hasMultiChild) {
        baseLoan = 135
    }

    // 退役军人基础额度
    if (isVeteran) {
        baseLoan = Math.max(baseLoan, 108)
    }

    // 计算最终额度
    const finalLoan = baseLoan + creditBonus + threeYearBonus

    // 生成提示语
    let tips = ''

    if (hasMultiChild) {
        tips += '根据公积金多孩家庭的上浮政策'
    } else if (isVeteran) {
        tips += '根据公积金退役军人上浮政策'
    } else {
        tips += '根据公积金相关政策'
    }

    tips += `，${creditTip}`

    if (threeYearBonus > 0) {
        tips += '，同时叠加您连续缴纳及三年未提取上浮10万元的政策'
    }

    tips += `，您公积金可贷额度为${finalLoan}万元`

    if (creditScore < 111) {
        tips += '，建议您可以在办理公积金贷款前去累加您的信用分'
    }

    tips += '。'

    // 退役军人特别致敬
    if (isVeteran) {
        tips += '一朝戎装，一生军魂。感谢您用青春守护家国，退役不褪色，小易向您致敬。'
    }

    tips += '较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。'

    return {
        loanAmountWan: finalLoan,
        loanAmount: finalLoan * 10000,
        tips,
        needCreditReport: true,
        creditScoreLink: creditScore < 111 ? 'https://credit.yiwu.gov.cn' : undefined
    }
}
