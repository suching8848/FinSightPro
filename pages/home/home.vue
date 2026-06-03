<template>
  <scroll-view scroll-y class="page">
    <view class="safe"></view>

    <view class="header">
      <view>
        <text class="hello">Good evening</text>
        <text class="name">FinSight Pro</text>
      </view>

      <view class="avatar">
        <text>¥</text>
      </view>
    </view>

    <view class="balance-card">
      <view class="balance-top">
        <view>
          <text class="card-label">本月结余</text>
          <text class="balance">¥{{ finance.balance }}</text>
        </view>

        <view class="pro-badge">
          <text>PRO</text>
        </view>
      </view>

      <view class="balance-row">
        <view>
          <text class="mini-label">收入</text>
          <text class="mini-value">¥{{ finance.incomeTotal }}</text>
        </view>

        <view>
          <text class="mini-label">支出</text>
          <text class="mini-value">¥{{ finance.expenseTotal }}</text>
        </view>

        <view>
          <text class="mini-label">预算剩余</text>
          <text class="mini-value">¥{{ finance.budgetLeft }}</text>
        </view>
      </view>
    </view>

    <button class="record-btn" @click="goRecord">
      记一笔
    </button>

    <view class="budget-card">
      <view class="budget-head">
        <view>
          <text class="section-title">本月预算</text>
          <text class="section-desc">已使用 {{ finance.budgetPercent }}%</text>
        </view>

        <text class="budget-left">¥{{ finance.monthlyBudget }}</text>
      </view>

      <view class="progress">
        <view class="progress-inner" :style="{ width: finance.budgetPercent + '%' }"></view>
      </view>
    </view>

    <view class="quick-grid">
      <view class="quick-card">
        <text class="quick-label">今日消费</text>
        <text class="quick-value">¥{{ finance.todayExpense }}</text>
      </view>

      <view class="quick-card">
        <text class="quick-label">最大分类</text>
        <text class="quick-value">{{ topCategory }}</text>
      </view>

      <view class="quick-card">
        <text class="quick-label">账单数量</text>
        <text class="quick-value">{{ finance.records.length }}</text>
      </view>

      <view class="quick-card">
        <text class="quick-label">健康指数</text>
        <text class="quick-value">{{ healthScore }}</text>
      </view>
    </view>

    <view class="insight-card">
      <text class="section-title">智能消费建议</text>
      <text class="insight-text">
        {{ advice }}
      </text>
    </view>

    <view class="section-head">
      <text class="section-title">最近账单</text>
      <text class="more" @click="goAnalytics">分析</text>
    </view>

    <view class="record-list">
      <view
        v-for="item in finance.recentRecords"
        :key="item.id"
        class="record-item"
      >
        <view class="record-icon">
          <text>{{ getIcon(item.category) }}</text>
        </view>

        <view class="record-main">
          <text class="record-title">{{ item.category }}</text>
          <text class="record-note">{{ item.note }} · {{ item.date }}</text>
        </view>

        <view class="record-right">
          <text :class="['record-amount', item.type === 'income' ? 'income' : 'expense']">
            {{ item.type === 'income' ? '+' : '-' }}¥{{ item.amount }}
          </text>

          <text class="delete" @click="deleteRecord(item.id)">删除</text>
        </view>
      </view>
    </view>

    <view class="bottom-space"></view>
  </scroll-view>
</template>

<script setup>
import { computed } from 'vue'
import { useFinanceStore } from '@/stores/finance.js'

const finance = useFinanceStore()

const topCategory = computed(() => {
  const list = [...finance.categoryStats].sort((a, b) => b.amount - a.amount)
  return list[0]?.category || '暂无'
})

const healthScore = computed(() => {
  if (finance.budgetPercent < 50) return 92
  if (finance.budgetPercent < 75) return 84
  if (finance.budgetPercent < 90) return 72
  return 58
})

const advice = computed(() => {
  if (finance.records.length === 0) {
    return '当前还没有账单数据，先记录几笔消费后，我会为你生成更准确的消费建议。'
  }

  if (finance.budgetPercent >= 90) {
    return '本月预算已经接近上限，建议减少非必要消费，优先控制购物、娱乐和外卖支出。'
  }

  if (finance.budgetPercent >= 70) {
    return `当前预算使用率为 ${finance.budgetPercent}%，消费节奏略快，最高支出分类是「${topCategory.value}」。`
  }

  return `当前预算使用率为 ${finance.budgetPercent}%，整体消费健康。建议继续关注「${topCategory.value}」类支出。`
})

function goRecord() {
  uni.switchTab({
    url: '/pages/record/record'
  })
}

function goAnalytics() {
  uni.switchTab({
    url: '/pages/analytics/analytics'
  })
}

function deleteRecord(id) {
  uni.showModal({
    title: '删除账单',
    content: '确定要删除这条账单吗？',
    success(res) {
      if (res.confirm) {
        finance.removeRecord(id)

        uni.showToast({
          title: '已删除',
          icon: 'success'
        })
      }
    }
  })
}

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
  align-items: center;
  justify-content: space-between;
}

.hello {
  display: block;
  font-size: 26rpx;
  color: #8b93a7;
}

.name {
  display: block;
  margin-top: 8rpx;
  font-size: 46rpx;
  font-weight: 900;
  color: #ffffff;
}

.avatar {
  width: 92rpx;
  height: 92rpx;
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ffffff, #9d8cff);
  color: #111827;
  font-size: 42rpx;
  font-weight: 900;
}

.balance-card {
  margin-top: 36rpx;
  padding: 40rpx;
  border-radius: 44rpx;
  background: linear-gradient(135deg, #7c5cff, #35d6a3);
  box-shadow: 0 32rpx 100rpx rgba(124, 92, 255, 0.3);
}

.balance-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.card-label {
  display: block;
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.75);
}

.balance {
  display: block;
  margin-top: 18rpx;
  font-size: 72rpx;
  font-weight: 900;
  color: #ffffff;
  letter-spacing: -2rpx;
}

.pro-badge {
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 900;
}

.balance-row {
  display: flex;
  justify-content: space-between;
  margin-top: 36rpx;
}

.mini-label {
  display: block;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}

.mini-value {
  display: block;
  margin-top: 8rpx;
  font-size: 30rpx;
  font-weight: 800;
  color: #ffffff;
}

.record-btn {
  margin-top: 28rpx;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 999rpx;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 900;
  background: linear-gradient(90deg, #7c5cff, #35d6a3);
}

.budget-card,
.insight-card {
  margin-top: 28rpx;
  padding: 32rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.budget-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  display: block;
  font-size: 32rpx;
  font-weight: 900;
  color: #ffffff;
}

.section-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #8b93a7;
}

.budget-left {
  font-size: 28rpx;
  color: #35d6a3;
  font-weight: 900;
}

.progress {
  height: 16rpx;
  margin-top: 28rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
}

.progress-inner {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #9d8cff, #35d6a3);
}

.quick-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 28rpx;
}

.quick-card {
  width: 334rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.quick-label {
  display: block;
  font-size: 24rpx;
  color: #8b93a7;
}

.quick-value {
  display: block;
  margin-top: 18rpx;
  font-size: 40rpx;
  font-weight: 900;
  color: #ffffff;
}

.insight-text {
  display: block;
  margin-top: 18rpx;
  line-height: 1.8;
  font-size: 26rpx;
  color: #a8b1c7;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 36rpx;
  margin-bottom: 20rpx;
}

.more {
  font-size: 24rpx;
  color: #9d8cff;
}

.record-item {
  display: flex;
  align-items: center;
  padding: 28rpx;
  margin-bottom: 20rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.record-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 22rpx;
  background: rgba(255, 255, 255, 0.12);
  font-size: 34rpx;
}

.record-main {
  flex: 1;
}

.record-title {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
  color: #ffffff;
}

.record-note {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #8b93a7;
}

.record-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.record-amount {
  font-size: 30rpx;
  font-weight: 900;
}

.income {
  color: #35d6a3;
}

.expense {
  color: #ff6b8a;
}

.delete {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: #8b93a7;
}

.bottom-space {
  height: 80rpx;
}
</style>