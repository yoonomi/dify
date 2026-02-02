# 环境配置示例

## 方法1：使用环境变量文件（推荐）

创建文件：`miniprogram/.env.development`

```bash
# Dify API配置
DIFY_API_KEY=app-xxxxxxxxxxxxx
DIFY_API_URL=https://api.dify.ai/v1
```

## 方法2：直接修改dify.ts

打开文件：`miniprogram/src/services/dify.ts`

找到第4行：
```typescript
const API_KEY = 'YOUR_DIFY_APP_KEY' // Replace with user's key
```

替换为你的真实API Key：
```typescript
const API_KEY = 'app-xxxxxxxxxxxxx' // ← 从Dify平台复制
```

## 如何获取Dify API Key？

1. 访问 https://cloud.dify.ai/
2. 登录/注册账号
3. 创建"Chatflow"应用
4. 进入应用 → 左侧"API访问" → "创建密钥"
5. 复制API Key（格式：`app-xxxx...`）

## 导入Chatflow DSL

1. Dify应用 → 右上角"..." → "导入DSL"
2. 选择文件：`dify-config/dsl/xiaoyi_chatflow.yml`
3. 点击"导入"

## 验证配置

在微信开发者工具Console中运行：
```javascript
// 粘贴到Console并回车
const test = async () => {
  const res = await wx.request({
    url: 'https://api.dify.ai/v1/chat-messages',
    method: 'POST',
    header: {
      'Authorization': 'Bearer app-xxxxxxxxxxxxx', // ← 替换你的Key
      'Content-Type': 'application/json'
    },
    data: {
      inputs: {},
      query: '你好',
      response_mode: 'blocking',
      user: 'test'
    }
  })
  console.log('测试结果:', res.data)
}
test()
```

✅ 成功：会看到AI的回复
❌ 失败：检查API Key是否正确
