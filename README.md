---
title: ListingCraft
emoji: 🛒
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# ListingCraft

面向海外 Amazon / Shopify / Etsy 卖家的 AI listing 改写工具（MVP）。

## 运行

需要 Node 20+（这台机器已有 v26）。零依赖，不用 npm install。

1. 把 `config.example.json` 复制成 `config.json`，填入你的 DeepSeek API Key（在 https://platform.deepseek.com 申请）。
2. 启动：

```bash
cd listingcraft
node server.mjs
```

3. 浏览器打开 http://127.0.0.1:8787

也支持环境变量：`DEEPSEEK_API_KEY`、`DEEPSEEK_BASE_URL`、`MODEL`、`PORT`。

## 已实现

- 英文落地页（hero / how it works / 定价 / FAQ）
- 改写表单：粘贴产品信息 → 选平台 → 生成 title + 5 条 bullets + description，可一键复制
- 免费额度：每个 IP 每月 5 次，存 `data/usage.json`
- `/api/rewrite` 调用 DeepSeek（JSON 输出），`/api/usage` 查剩余额度

## 上线前你必须自己做的事（我替不了）

1. **申请 DeepSeek API Key** 并充值少量额度
2. **注册收款**：Lemon Squeezy 或 Paddle（需要你的身份信息、银行账户），把 Pro 档 $19/月 的支付链接接到页面上
3. **部署**：把这个 `listingcraft/` 目录放到海外可访问的托管（Vercel / Render / Fly.io 或一台海外 VPS），拿到域名
4. **补法律页**：Terms / Privacy / Refund policy 三页（可以让我帮你写）
5. **获客**：去 Reddit 卖家版、X、Product Hunt 发帖，私信 20 个目标卖家送免费额度

## 已知限制

- 免费额度按 IP 计数，简单防刷；正式收费前要换成账号体系 + 真实支付回调
- 没有登录/注册，没有真正的付费解锁
- 没有接入支付回调，`$19/月` 目前只是展示
