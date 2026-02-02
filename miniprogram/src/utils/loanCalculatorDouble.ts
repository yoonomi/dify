// utils/loanCalculatorDouble.ts
import { LoanFormData, calculateSingleLoan } from './loanCalculator'

/**
 * 共同借款人数据
 */
export interface SecondaryEmployeeData {
    balance: number           // 账户余额
    monthlyDeposit: number    // 月缴存额
    depositMonths: number     // 缴存月数
    accountType: string       // 账户类型
    age: number              // 年龄
}

/**
 * 双职工数据
 */
export interface DoubleEmployeeData {
    primary: LoanFormData              // 主贷人
    secondary: SecondaryEmployeeData   // 共同借款人
}

/**
 * 计算共同借款人的基础额度
 */
function calculateSecondaryLoan(data: SecondaryEmployeeData) {
    const { balance, monthlyDeposit, depositMonths, accountType, age } = data

    // 1. 基础额度计算（与主贷人相同逻辑）
    const balanceMultiplier = accountType === '补充公积金账户' ? 40 : 20
    const balanceLoan = balance * balanceMultiplier

    const depositMultiplier = depositMonths < 12 ? 15 :
        depositMonths < 24 ? 20 :
            depositMonths < 36 ? 25 : 30
    const depositLoan = monthlyDeposit * depositMultiplier * 10000

    let baseLoan = Math.max(balanceLoan, depositLoan)

    // 2. 年龄调整（60岁以上降低额度）
    if (age >= 60) {
        baseLoan = baseLoan * 0.8
    }

    // 3. 共同借款人额度不超过40万
    const finalLoan = Math.min(baseLoan, 400000)

    return {
        loanAmountWan: finalLoan / 10000,
        loanAmount: finalLoan
    }
}

/**
 * 双职工贷款计算
 */
export function calculateDoubleLoan(data: DoubleEmployeeData) {
    // 1. 分别计算主贷人和共同借款人的基础额度
    const primaryResult = calculateSingleLoan(data.primary)
    const secondaryResult = calculateSecondaryLoan(data.secondary)

    // 2. 双职工总额度 = 主贷人额度 + 共同借款人额度
    // 但不超过80万元上限
    const totalLoan = Math.min(
        primaryResult.loanAmount + secondaryResult.loanAmount,
        800000  // 80万上限
    )

    const tips = `主贷人可贷${primaryResult.loanAmountWan}万元，共同借款人可贷${secondaryResult.loanAmountWan}万元，合计最高可贷${(totalLoan / 10000).toFixed(1)}万元（不超过80万元上限）`

    return {
        loanAmountWan: totalLoan / 10000,
        loanAmount: totalLoan,
        primaryContribution: primaryResult.loanAmount,
        secondaryContribution: secondaryResult.loanAmount,
        tips,
        needCreditReport: true
    }
}
