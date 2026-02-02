"""
公积金贷款额度计算逻辑（单职工）

根据义乌市公积金政策，计算单职工最高可贷额度
"""

def main(
    # 基础信息
    is_continuous_6m: bool,
    balance: float,
    credit_score: int,
    is_3y_no_withdraw: bool,
    has_multi_child: bool,
    
    # 特殊人群
    is_talent_abc: bool,
    is_phd: bool,
    is_veteran: bool,
    is_soldier: bool
) -> dict:
    """
    单职工贷款额度计算
    
    返回：
    {
        "loan_amount_wan": 90,  # 万元
        "loan_amount": 900000,  # 元
        "tips": "计算说明",
        "need_credit_report": True/False
    }
    """
    
    # 1. 高层次人才ABC类：全额
    if is_talent_abc:
        return {
            "loan_amount_wan": 999,
            "loan_amount": 9990000,
            "tips": "根据公积金相关政策，您公积金可贷额度为您实际房屋价值扣除首付款后剩余金额的全额。较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。",
            "need_credit_report": True
        }
    
    # 2. 全日制博士：180万
    if is_phd:
        return {
            "loan_amount_wan": 180,
            "loan_amount": 1800000,
            "tips": "根据公积金相关政策，您公积金可贷额度为180万元（若您房屋价值扣除首付款后，低于180万元，则按实际金额作为您的贷款额度）。较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。",
            "need_credit_report": True
        }
    
    # 3. 账户余额 < 4.5万：余额*20倍（不考虑上浮）
    if balance < 45000:
        base_amount = balance * 20
        base_amount_wan = int(base_amount / 10000)
        return {
            "loan_amount_wan": base_amount_wan,
            "loan_amount": base_amount_wan * 10000,
            "tips": f"根据公积金相关政策，您的账户余额未达到最低要求（4.5万元），无法根据信用分及别的条件进行上浮，您的公积金可贷额度为{base_amount_wan}万元，建议您可以将余额达到4.5万元后，根据别的上浮条件及当时的政策再算可贷额度。",
            "need_credit_report": True,
            "suggest_45k": True
        }
    
    # 4. 现役军人：120万（固定）
    if is_soldier:
        return {
            "loan_amount_wan": 120,
            "loan_amount": 1200000,
            "tips": "根据公积金现役军人上浮政策，您公积金可贷额度为120万元。感谢您的坚守与奉献，换来了山河无恙、国泰民安，小易向您致敬。较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。",
            "need_credit_report": True
        }
    
    # ========== 余额 >= 4.5万的计算逻辑 ==========
    
    # 基础额度：90万
    base_loan = 90
    
    # 信用分上浮
    credit_bonus = 0
    if credit_score >= 111:
        credit_bonus = 30
        credit_tip = "您的信用分已达到最高可上浮标准"
    elif credit_score >= 108:
        credit_bonus = 20
        credit_tip = "您的信用分未达到最高可上浮标准（111分及以上）"
    elif credit_score >= 105:
        credit_bonus = 10
        credit_tip = "您的信用分未达到最高可上浮标准（111分及以上）"
    else:
        credit_tip = "您的信用分未达到105分的上浮要求"
    
    # 连续3年未提取上浮
    three_year_bonus = 10 if (is_3y_no_withdraw and credit_score >= 105) else 0
    
    # 多子女家庭上浮
    multi_child_base = 135 if has_multi_child else 90
    
    # 退役军人上浮
    veteran_base = 108 if is_veteran else 90
    
    # 计算最终额度（取最大值）
    final_base = max(base_loan, multi_child_base, veteran_base)
    
    # 加上信用分和三年未提取的上浮
    final_loan = final_base + credit_bonus + three_year_bonus
    
    # 生成提示语
    tips_parts = []
    
    if has_multi_child:
        tips_parts.append("根据公积金多孩家庭的上浮政策")
    elif is_veteran:
        tips_parts.append("根据公积金退役军人上浮政策")
    else:
        tips_parts.append("根据公积金相关政策")
    
    if credit_bonus > 0:
        tips_parts.append(f"，{credit_tip}")
    else:
        tips_parts.append(f"，{credit_tip}")
    
    if is_3y_no_withdraw and credit_score >= 105:
        tips_parts.append("，同时叠加您连续缴纳及三年未提取上浮10万元的政策")
    
    tips_parts.append(f"，您公积金可贷额度为{final_loan}万元")
    
    if credit_score < 111:
        tips_parts.append("，建议您可以在办理公积金贷款前去累加您的信用分")
    
    tips = "".join(tips_parts) + "。"
    
    # 退役军人特别致敬
    if is_veteran:
        tips += "一朝戎装，一生军魂。感谢您用青春守护家国，退役不褪色，小易向您致敬。"
    
    tips += "较为精准额度需要上传您及配偶的征信报告、公积金缴存情况及房屋价格等信息，小易再帮您计算哦。"
    
    return {
        "loan_amount_wan": final_loan,
        "loan_amount": final_loan * 10000,
        "tips": tips,
        "need_credit_report": True,
        "credit_score_link": "https://example.com/credit-score-guide" if credit_score < 111 else None
    }
