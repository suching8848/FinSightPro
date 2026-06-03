# FinSight Pro

高级个人财务管理 App，基于 **uni-app (Vue 3 + Pinia)** 构建，支持 iOS、Android、H5 及微信小程序多端运行。

## 功能概览

| 模块 | 说明 |
|------|------|
| **首页** | 本月结余总览、收支统计、预算进度条、今日消费 / 最大分类 / 账单数量 / 健康指数快览、智能消费建议、最近账单列表 |
| **记账** | 支出/收入切换，分类选择（餐饮、交通、购物、娱乐等 11 个分类），金额输入，备注填写 |
| **分析** | 7 天支出趋势柱状图、分类消费排行（占比 + 进度条）、综合健康评分、AI 智能建议卡片 |
| **我的** | 用户信息卡片、累计收支 / 月预算 / 账单数量汇总、清空数据 |

## 技术栈

- **框架**: uni-app (DCloud)
- **语言**: Vue 3 (Composition API `<script setup>`)
- **状态管理**: Pinia
- **样式**: SCSS，暗色主题（Nebula Dark），rpx 响应式单位
- **数据持久化**: `uni.getStorageSync` / `uni.setStorageSync`

## 项目结构

```
FinSightPro/
├── App.vue                 # 根组件
├── main.js                 # 入口：SSR App + Pinia
├── manifest.json           # 跨平台配置（权限、启动屏、图标等）
├── pages.json              # 页面注册 + TabBar 配置
├── uni.scss                # 全局 SCSS 设计变量
├── package.json            # 项目信息与构建脚本
├── template.h5.html        # H5 平台 HTML 模板
├── index.html              # 开发服务器入口
├── pages/
│   ├── home/home.vue       # 首页 - 仪表盘
│   ├── record/record.vue   # 记账页
│   ├── analytics/analytics.vue  # 分析页
│   └── profile/profile.vue # 我的页
├── stores/
│   └── finance.js          # Pinia 全局状态（账单、预算）
└── static/
    ├── app-plus/           # 原生 App 图标资源
    └── web/                # H5 依赖库
```

## 快速开始

### 环境要求

- **[HBuilderX](https://www.dcloud.io/hbuilderx.html)** App 开发版（推荐）
- 或 Node.js + uni-app CLI

### HBuilderX 运行（推荐）

1. 下载安装 [HBuilderX App 开发版](https://www.dcloud.io/hbuilderx.html)
2. 打开 `FinSightPro/` 目录作为项目
3. 点击工具栏 **运行 → 运行到浏览器 → Chrome** 即可预览 H5 版
4. 连接手机后点击 **运行 → 运行到手机或模拟器** 真机调试

### CLI 运行

```bash
cd FinSightPro
npm run dev:h5        # H5 开发模式，浏览器访问
```

## 设计规范

采用深色金融主题（FinSight Dark），全局设计变量定义在 [`uni.scss`](uni.scss)：

- 背景: `#0b1020` / `#070a13`
- 主色: `#7c5cff`（紫）, 辅助色: `#35d6a3`（绿）
- 卡片: 毛玻璃效果 `rgba(255,255,255,0.08)` + 微边框
- 排版: rpx 响应式单位，大粗体白色文字

## 数据模型

```js
// 账单记录
{
  id: Number,           // 时间戳 ID
  type: 'income' | 'expense',
  amount: Number,
  category: String,     // 餐饮/交通/购物/娱乐/住房/学习/医疗/工资/副业/投资/奖金
  note: String,
  date: 'YYYY-MM-DD'
}
```

## License

MIT
