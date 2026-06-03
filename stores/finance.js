import { defineStore } from 'pinia'

const RECORD_KEY = 'FINSIGHT_RECORDS'
const BUDGET_KEY = 'FINSIGHT_BUDGET'

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getToday() {
  return formatDate(new Date())
}

function getDateByOffset(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)

  return formatDate(date)
}

function getDefaultRecords() {
  return [
    {
      id: 1,
      type: 'income',
      amount: 16800,
      category: '工资',
      note: '本月工资',
      date: getDateByOffset(-6)
    },
    {
      id: 2,
      type: 'expense',
      amount: 238,
      category: '餐饮',
      note: '朋友聚餐',
      date: getDateByOffset(-5)
    },
    {
      id: 3,
      type: 'expense',
      amount: 129,
      category: '购物',
      note: '生活用品',
      date: getDateByOffset(-4)
    },
    {
      id: 4,
      type: 'expense',
      amount: 68,
      category: '交通',
      note: '打车',
      date: getDateByOffset(-3)
    },
    {
      id: 5,
      type: 'expense',
      amount: 320,
      category: '娱乐',
      note: '电影和聚会',
      date: getDateByOffset(-2)
    },
    {
      id: 6,
      type: 'expense',
      amount: 56,
      category: '餐饮',
      note: '午餐',
      date: getDateByOffset(-1)
    },
    {
      id: 7,
      type: 'expense',
      amount: 88,
      category: '学习',
      note: '课程资料',
      date: getDateByOffset(0)
    }
  ]
}

export const useFinanceStore = defineStore('finance', {
  state: () => ({
    records: uni.getStorageSync(RECORD_KEY) || getDefaultRecords(),
    monthlyBudget: uni.getStorageSync(BUDGET_KEY) || 12000
  }),

  getters: {
    incomeTotal(state) {
      return state.records
        .filter(item => item.type === 'income')
        .reduce((sum, item) => sum + Number(item.amount), 0)
    },

    expenseTotal(state) {
      return state.records
        .filter(item => item.type === 'expense')
        .reduce((sum, item) => sum + Number(item.amount), 0)
    },

    balance() {
      return this.incomeTotal - this.expenseTotal
    },

    budgetLeft() {
      return this.monthlyBudget - this.expenseTotal
    },

    budgetPercent() {
      if (!this.monthlyBudget) return 0

      return Math.min(
        Math.round((this.expenseTotal / this.monthlyBudget) * 100),
        100
      )
    },

    todayExpense(state) {
      const today = getToday()

      return state.records
        .filter(item => item.type === 'expense' && item.date === today)
        .reduce((sum, item) => sum + Number(item.amount), 0)
    },

    recentRecords(state) {
      return [...state.records].slice(0, 8)
    },

    categoryStats(state) {
      const map = {}

      state.records
        .filter(item => item.type === 'expense')
        .forEach(item => {
          if (!map[item.category]) {
            map[item.category] = 0
          }

          map[item.category] += Number(item.amount)
        })

      return Object.keys(map).map(category => ({
        category,
        amount: map[category]
      }))
    }
  },

  actions: {
    save() {
      uni.setStorageSync(RECORD_KEY, this.records)
      uni.setStorageSync(BUDGET_KEY, this.monthlyBudget)
    },

    addRecord(record) {
      this.records.unshift({
        id: Date.now(),
        date: getToday(),
        ...record
      })

      this.save()
    },

    removeRecord(id) {
      this.records = this.records.filter(item => item.id !== id)
      this.save()
    },

    clearRecords() {
      this.records = []
      this.save()
    },

    resetDemoData() {
      this.records = getDefaultRecords()
      this.save()
    },

    setBudget(value) {
      this.monthlyBudget = Number(value)
      this.save()
    }
  }
})