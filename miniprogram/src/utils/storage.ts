// utils/storage.ts
import Taro from '@tarojs/taro'

export const STORAGE_KEYS = {
    LOAN_FORM_DRAFT: 'loan_form_draft',
    CREDIT_FORM_DRAFT: 'credit_form_draft',
    CONVERSATION_HISTORY: 'conversation_history'
}

/**
 * 保存数据草稿
 */
export async function saveDraft(key: string, data: any): Promise<void> {
    try {
        await Taro.setStorage({
            key,
            data: JSON.stringify(data)
        })
    } catch (err) {
        console.error('保存草稿失败', err)
    }
}

/**
 * 加载数据草稿
 */
export async function loadDraft<T>(key: string): Promise<T | null> {
    try {
        const { data } = await Taro.getStorage({ key })
        return JSON.parse(data) as T
    } catch {
        return null
    }
}

/**
 * 清除草稿
 */
export async function clearDraft(key: string): Promise<void> {
    try {
        await Taro.removeStorage({ key })
    } catch (err) {
        console.error('清除草稿失败', err)
    }
}

/**
 * 防抖函数用于自动保存
 */
export function createAutoSave<T>(
    key: string,
    delay: number = 500
): (data: T) => void {
    let timer: NodeJS.Timeout | null = null

    return (data: T) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            saveDraft(key, data)
        }, delay)
    }
}
