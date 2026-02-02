
def main(balance: float, monthly_deposit: float, city: str) -> dict:
    """
    Dify Code Node Logic for Provident Fund Loan Calculation.
    
    Args:
        balance (float): The current balance in the provident fund account.
        monthly_deposit (float): The monthly deposit amount.
        city (str): The city name (e.g., "杭州", "上海").
    
    Returns:
        dict: Contains max_loan amount and a result text string.
    """
    
    # 城市系数配置 (示例数据，实际应与 RAG 或数据库对齐)
    # City Coefficients Map
    city_coefficients = {
        "杭州": 15,
        "上海": 14, # Example
        "北京": 12  # Example
    }
    
    # Default coefficient if city not found
    default_coefficient = 12
    
    # Normalize city input (remove common suffixes)
    safe_city = city.replace("市", "").strip()
    
    coefficient = city_coefficients.get(safe_city, default_coefficient)
    
    # Calculation Logic
    # 杭州公式示例：贷款额度 = 余额 * 15倍
    # 实际通常还有上限 (如杭州单人最高60万/双人100万)，这里仅计算倍数额度
    calculated_loan = balance * coefficient
    
    # 格式化金额 (保留2位小数)
    max_loan = round(calculated_loan, 2)
    
    return {
        "max_loan": max_loan,
        "city_coefficient": coefficient,
        "result_text": f"根据您在{safe_city}的缴存情况（余额 {balance} 元），按照 {coefficient} 倍系数计算，您的预估最高可贷额度为 {max_loan} 元。"
    }
