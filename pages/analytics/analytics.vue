<template>
  <scroll-view scroll-y class="page">
    <view class="safe"></view>

    <view class="header">
      <view>
        <text class="hello">Financial Insight</text>
        <text class="title">消费分析</text>
      </view>

      <view class="score-card">
        <text class="score">{{ healthScore }}</text>
        <text class="score-label">健康分</text>
      </view>
    </view>

    <view class="summary-card">
      <view>
        <text class="summary-label">本月总支出</text>
        <text class="summary-value">¥{{ finance.expenseTotal }}</text>
      </view>

      <view>
        <text class="summary-label">预算使用率</text>
        <text class="summary-value">{{ finance.budgetPercent }}%</text>
      </view>
    </view>

    <view class="section-head">
      <text class="section-title">支出趋势</text>
      <text class="section-desc">最近 7 天消费变化</text>
    </view>

    <view class="chart-card">
      <view class="bar-chart">
       <view
         v-for="(item, index) in trend"
         :key="index"
         class="bar-item"
       >
         <text class="bar-amount">¥{{ item.amount }}</text>
       
         <view class="bar-bg">
           <view class="bar" :style="{ height: item.height + 'rpx' }"></view>
         </view>
       
         <text class="bar-label">{{ item.label }}</text>
       </view>
      </view>
    </view>

    <view class="section-head">
      <text class="section-title">分类排行</text>
      <text class="section-desc">看清钱花在哪里</text>
    </view>

    <view class="rank-card">
      <view
        v-for="item in categoryRank"
        :key="item.category"
        class="rank-item"
      >
        <view class="rank-top">
          <view class="rank-left">
            <view class="cat-icon">
              <text>{{ getIcon(item.category) }}</text>
            </view>

            <view>
              <text class="cat-name">{{ item.category }}</text>
              <text class="cat-percent">{{ item.percent }}%</text>
            </view>
          </view>

          <text class="cat-amount">¥{{ item.amount }}</text>
        </view>

        <view class="rank-progress">
          <view class="rank-progress-inner" :style="{ width: item.percent + '%' }"></view>
        </view>
      </view>
    </view>

    <view class="ai-card">
      <view class="ai-badge">
        <text>AI</text>
      </view>

      <view class="ai-content">
        <text class="ai-title">智能消费建议</text>
        <text class="ai-text">{{ advice }}</text>
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
import { computed } from 'vue'
import { useFinanceStore } from '@/stores/finance.js'

const finance = useFinanceStore()

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getWeekLabel(date) {
  const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekMap[date.getDay()]
}

const trend = computed(() => {
  const days = []
  const today = new Date()

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)

    const dateText = formatDate(date)

    const amount = finance.records
      .filter(item => item.type === 'expense' && item.date === dateText)
      .reduce((sum, item) => sum + Number(item.amount), 0)

    days.push({
      label: getWeekLabel(date),
      date: dateText,
      amount
    })
  }

  const maxAmount = Math.max(...days.map(item => item.amount), 1)

  return days.map(item => ({
    ...item,
    height: item.amount === 0 ? 12 : Math.round((item.amount / maxAmount) * 190)
  }))
})

const categoryRank = computed(() => {
  const total = finance.expenseTotal || 1

  return finance.categoryStats
    .map(item => ({
      ...item,
      percent: Math.round((item.amount / total) * 100)
    }))
    .sort((a, b) => b.amount - a.amount)
})

const topCategory = computed(() => {
  return categoryRank.value[0]?.category || '暂无'
})

const healthScore = computed(() => {
  let score = 100

  // 预算使用率扣分
  if (finance.budgetPercent > 100) {
    score -= 35
  } else if (finance.budgetPercent > 90) {
    score -= 25
  } else if (finance.budgetPercent > 75) {
    score -= 15
  } else if (finance.budgetPercent > 60) {
    score -= 8
  }

  // 今日消费过高扣分
  const avgDailyBudget = finance.monthlyBudget / 30

  if (finance.todayExpense > avgDailyBudget * 2) {
    score -= 15
  } else if (finance.todayExpense > avgDailyBudget * 1.3) {
    score -= 8
  }

  // 最大分类占比过高扣分
  const top = categoryRank.value[0]

  if (top && top.percent > 50) {
    score -= 12
  } else if (top && top.percent > 35) {
    score -= 6
  }

  // 账单太少，分析可信度低
  if (finance.records.length < 3) {
    score -= 5
  }

  return Math.max(score, 40)
})
const advice = computed(() => {
  if (finance.records.length === 0) {
    return '当前暂无账单数据，建议先记录收入和支出，系统会自动生成消费分析。'
  }

  if (finance.budgetPercent >= 90) {
    return '你的本月预算已经接近上限，建议减少非必要消费，优先控制购物、娱乐和外卖支出。'
  }

  if (finance.budgetPercent >= 70) {
    return `本月预算使用率为 ${finance.budgetPercent}%，消费节奏略快，当前最高支出分类是「${topCategory.value}」。`
  }

  return `当前预算使用率为 ${finance.budgetPercent}%，整体消费健康。建议继续关注「${topCategory.value}」类支出。`
})

function getIcon(category) {
  const map = {
    餐饮: '🍽',
    交通: '🚗',
    购物: '🛍',
    娱乐: '🎮',
    住房: '🏠',
    学习: '📚',
    医疗: '💊',
    工资: '💼',
    副业: '✨',
    投资: '📈',
    奖金: '🏆'
  }

  return map[category] || '💳'
}
</script>

<style lang="scss">
.page {
  min-height: 100vh;
  padding: 0 28rpx 60rpx;
  box-sizing: border-box;
  background: radial-gradient(circle at 80% 0%, #40308d 0%, #0b1020 36%, #070a13 100%);
}

.safe {
  height: 80rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hello {
  display: block;
  font-size: 26rpx;
  color: #8b93a7;
}

.title {
  display: block;
  margin-top: 8rpx;
  font-size: 52rpx;
  font-weight: 900;
  color: #ffffff;
}

.score-card {
  width: 112rpx;
  height: 112rpx;
  border-radius: 36rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #ffffff, #9d8cff);
  color: #111827;
}

.score {
  font-size: 38rpx;
  font-weight: 900;
}

.score-label {
  margin-top: 4rpx;
  font-size: 20rpx;
  font-weight: 700;
}

.summary-card {
  display: flex;
  justify-content: space-between;
  margin-top: 36rpx;
  padding: 36rpx;
  border-radius: 40rpx;
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.92), rgba(53, 214, 163, 0.72));
  box-shadow: 0 32rpx 100rpx rgba(124, 92, 255, 0.28);
}

.summary-label {
  display: block;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.72);
}

.summary-value {
  display: block;
  margin-top: 14rpx;
  font-size: 44rpx;
  font-weight: 900;
  color: #ffffff;
}

.section-head {
  margin-top: 40rpx;
  margin-bottom: 22rpx;
}

.section-title {
  display: block;
  font-size: 34rpx;
  font-weight: 900;
  color: #ffffff;
}

.section-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #8b93a7;
}

.chart-card,
.rank-card,
.ai-card {
  padding: 32rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.bar-chart {
  height: 260rpx;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bar-bg {
  height: 210rpx;
  width: 46rpx;
  display: flex;
  align-items: flex-end;
}

.bar {
  width: 46rpx;
  border-radius: 999rpx 999rpx 12rpx 12rpx;
  background: linear-gradient(180deg, #9d8cff, #35d6a3);
  box-shadow: 0 12rpx 36rpx rgba(124, 92, 255, 0.36);
}

.bar-label {
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #8b93a7;
}

.rank-item {
  margin-bottom: 28rpx;
}

.rank-item:last-child {
  margin-bottom: 0;
}

.rank-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.rank-left {
  display: flex;
  align-items: center;
}

.cat-icon {
  width: 72rpx;
  height: 72rpx;
  margin-right: 20rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
  background: rgba(255, 255, 255, 0.12);
}

.cat-name {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
  color: #ffffff;
}

.cat-percent {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #8b93a7;
}

.cat-amount {
  font-size: 30rpx;
  font-weight: 900;
  color: #ffffff;
}

.rank-progress {
  height: 12rpx;
  margin-top: 18rpx;
  overflow: hidden;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.1);
}

.rank-progress-inner {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #7c5cff, #35d6a3);
}

.ai-card {
  display: flex;
  margin-top: 36rpx;
}

.ai-badge {
  width: 72rpx;
  height: 72rpx;
  margin-right: 22rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #111827;
  background: linear-gradient(135deg, #ffffff, #35d6a3);
  font-size: 28rpx;
  font-weight: 900;
}

.ai-content {
  flex: 1;
}

.ai-title {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
  color: #ffffff;
}

.ai-text {
  display: block;
  margin-top: 12rpx;
  line-height: 1.8;
  font-size: 26rpx;
  color: #a8b1c7;
}

.bar-amount {
  margin-bottom: 12rpx;
  font-size: 20rpx;
  color: #a8b1c7;
}
</style>