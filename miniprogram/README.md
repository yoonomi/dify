# 小易客户端（微信小程序）

## 环境搭建
1. 在终端打开 `miniprogram/` 目录
2. 运行 `npm install` 安装依赖

## 开发调试
1. 运行 `npm run dev:weapp`（保持终端开启，自动监听代码修改）
2. 打开**微信开发者工具**
3. 导入 `miniprogram/` 文件夹
4. **重要**：编译后的代码在 `miniprogram/dist/` 目录，如果开发者工具询问项目目录，请选择 `miniprogram/`

## 配置说明
- 打开 `src/services/dify.ts`，将 `YOUR_DIFY_APP_KEY` 替换为您的 Dify App API Key

