<template>
  <view class="page">
    <view class="safe"></view>

    <view class="profile-card">
      <view class="avatar">
        <text>¥</text>
      </view>

      <text class="name">FinSight Pro</text>
      <text class="role">高级个人财务管理 App</text>
    </view>

    <view class="menu">
      <view class="menu-item">
        <text class="menu-title">总收入</text>
        <text class="menu-value">¥{{ finance.incomeTotal }}</text>
      </view>

      <view class="menu-item">
        <text class="menu-title">总支出</text>
        <text class="menu-value">¥{{ finance.expenseTotal }}</text>
      </view>

      <view class="menu-item">
        <text class="menu-title">月预算</text>
        <text class="menu-value">¥{{ finance.monthlyBudget }}</text>
      </view>

      <view class="menu-item">
        <text class="menu-title">账单数量</text>
        <text class="menu-value">{{ finance.records.length }} 条</text>
      </view>
    </view>

    <button class="clear-btn" @click="clearData">
      清空账单数据
    </button>
  </view>
</template>

<script setup>
import { useFinanceStore } from '@/stores/finance.js'

const finance = useFinanceStore()

function clearData() {
  uni.showModal({
    title: '确认清空',
    content: '清空后账单数据将无法恢复，确定继续吗？',
    success(res) {
      if (res.confirm) {
        finance.clearRecords()

        uni.showToast({
          title: '已清空',
          icon: 'success'
        })
      }
    }
  })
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

.profile-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56rpx 30rpx;
  border-radius: 44rpx;
  background: rgba(255, 255, 255, 0.09);
  border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.avatar {
  width: 140rpx;
  height: 140rpx;
  border-radius: 46rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ffffff, #9d8cff 55%, #35d6a3);
  color: #111827;
  font-size: 52rpx;
  font-weight: 900;
}

.name {
  margin-top: 28rpx;
  font-size: 42rpx;
  font-weight: 900;
  color: #ffffff;
}

.role {
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #8b93a7;
}

.menu {
  margin-top: 36rpx;
  overflow: hidden;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.menu-item {
  display: flex;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
}

.menu-title {
  font-size: 28rpx;
  color: #ffffff;
}

.menu-value {
  font-size: 26rpx;
  color: #8b93a7;
}

.clear-btn {
  margin-top: 40rpx;
  height: 96rpx;
  line-height: 96rpx;
  border-radius: 999rpx;
  color: #ffffff;
  background: linear-gradient(90deg, #ff6b8a, #7c5cff);
  font-size: 30rpx;
  font-weight: 900;
}
</style>