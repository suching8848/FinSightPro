<template>
  <view class="page">
    <view class="safe"></view>

    <text class="title">记一笔</text>
    <text class="subtitle">记录收入与支出，自动同步到首页</text>

    <view class="type-switch">
      <view
        :class="['type-item', form.type === 'expense' ? 'active' : '']"
        @click="changeType('expense')"
      >
        <text>支出</text>
      </view>

      <view
        :class="['type-item', form.type === 'income' ? 'active' : '']"
        @click="changeType('income')"
      >
        <text>收入</text>
      </view>
    </view>

    <view class="amount-card">
      <text class="currency">¥</text>
      <input
        v-model="form.amount"
        class="amount-input"
        type="digit"
        placeholder="0.00"
      />
    </view>

    <text class="block-title">分类</text>

    <view class="category-grid">
      <view
        v-for="item in currentCategories"
        :key="item.name"
        :class="['category-item', form.category === item.name ? 'selected' : '']"
        @click="form.category = item.name"
      >
        <text class="cat-icon">{{ item.icon }}</text>
        <text class="cat-name">{{ item.name }}</text>
      </view>
    </view>

    <view class="input-card">
      <input
        v-model="form.note"
        class="note-input"
        placeholder="备注，例如：午餐、打车、工资"
      />
    </view>

    <button class="save-btn" @click="saveRecord">
      保存账单
    </button>
  </view>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useFinanceStore } from '@/stores/finance.js'

const finance = useFinanceStore()

const expenseCategories = [
  { name: '餐饮', icon: '🍽' },
  { name: '交通', icon: '🚗' },
  { name: '购物', icon: '🛍' },
  { name: '娱乐', icon: '🎮' },
  { name: '住房', icon: '🏠' },
  { name: '学习', icon: '📚' },
  { name: '医疗', icon: '💊' }
]

const incomeCategories = [
  { name: '工资', icon: '💼' },
  { name: '副业', icon: '✨' },
  { name: '投资', icon: '📈' },
  { name: '奖金', icon: '🏆' }
]

const form = reactive({
  type: 'expense',
  amount: '',
  category: '餐饮',
  note: ''
})

const currentCategories = computed(() => {
  return form.type === 'expense' ? expenseCategories : incomeCategories
})

function changeType(type) {
  form.type = type
  form.category = type === 'expense' ? '餐饮' : '工资'
}

function saveRecord() {
  const amount = Number(form.amount)

  if (!amount || amount <= 0) {
    uni.showToast({
      title: '请输入正确金额',
      icon: 'none'
    })
    return
  }

  finance.addRecord({
    type: form.type,
    amount,
    category: form.category,
    note: form.note || '未填写备注'
  })

  uni.showToast({
    title: '保存成功',
    icon: 'success'
  })

  form.amount = ''
  form.note = ''

  setTimeout(() => {
    uni.switchTab({
      url: '/pages/home/home'
    })
  }, 500)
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

.title {
  display: block;
  font-size: 52rpx;
  font-weight: 900;
  color: #ffffff;
}

.subtitle {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #8b93a7;
}

.type-switch {
  display: flex;
  padding: 8rpx;
  margin-top: 40rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.08);
}

.type-item {
  flex: 1;
  height: 76rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #8b93a7;
  font-size: 28rpx;
  font-weight: 800;
}

.type-item.active {
  color: #111827;
  background: linear-gradient(135deg, #ffffff, #9d8cff);
}

.amount-card {
  display: flex;
  align-items: center;
  margin-top: 32rpx;
  padding: 34rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.currency {
  font-size: 52rpx;
  font-weight: 900;
  color: #ffffff;
  margin-right: 18rpx;
}

.amount-input {
  flex: 1;
  color: #ffffff;
  font-size: 64rpx;
  font-weight: 900;
}

.block-title {
  display: block;
  margin-top: 40rpx;
  margin-bottom: 24rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 900;
}

.category-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.category-item {
  width: 128rpx;
  height: 128rpx;
  margin-bottom: 20rpx;
  border-radius: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.category-item.selected {
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.9), rgba(53, 214, 163, 0.75));
}

.cat-icon {
  font-size: 38rpx;
}

.cat-name {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: #ffffff;
}

.input-card {
  margin-top: 24rpx;
  padding: 28rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.08);
}

.note-input {
  color: #ffffff;
  font-size: 28rpx;
}

.save-btn {
  margin-top: 44rpx;
  height: 96rpx;
  line-height: 96rpx;
  border-radius: 999rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 900;
  background: linear-gradient(90deg, #7c5cff, #35d6a3);
}
</style>