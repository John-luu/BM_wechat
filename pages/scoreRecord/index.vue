<template>
  <view class="score-record-container">
    <image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
    <view class="page-bg-mask"></view>
    <view class="page-content">

    <view class="summary-card">
      <text class="summary-title">信用分扣分记录</text>
      <text class="summary-subtitle">展示管理员扣分操作明细</text>
    </view>

    <view v-if="rows.length === 0" class="empty">
      <text class="empty-icon">📄</text>
      <text class="empty-text">暂无扣分记录</text>
    </view>

    <scroll-view v-else class="list" scroll-y="true">
      <view class="record-item" v-for="item in rows" :key="item.id">
        <view class="record-top">
          <text class="record-score">-{{ item.score || 0 }} 分</text>
          <text class="record-time">{{ formatTime(item.createdAt || item.created_at) }}</text>
        </view>
        <view class="record-row">
          <text class="label">扣分人</text>
          <text class="value">{{ item.operatorName || item.operator_name || '管理员' }}</text>
        </view>
        <view class="record-row" v-if="item.rid">
          <text class="label">预约编号</text>
          <text class="value">#{{ item.rid }}</text>
        </view>
      </view>
    </scroll-view>
    </view>
  </view>
</template>

<script>
import { post } from '@/utils/request'

export default {
  data() {
    return {
      rows: []
    }
  },
  methods: {
    getUser() {
      try {
        return uni.getStorageSync('userInfo') || {}
      } catch (e) {
        return {}
      }
    },
    formatTime(value) {
      if (!value) return ''
      const d = new Date(value)
      if (Number.isNaN(d.getTime())) return String(value)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const h = String(d.getHours()).padStart(2, '0')
      const min = String(d.getMinutes()).padStart(2, '0')
      const s = String(d.getSeconds()).padStart(2, '0')
      return `${y}-${m}-${day} ${h}:${min}:${s}`
    },
    fetchLogs() {
      const user = this.getUser()
      if (!user || !user.uid) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => {
          uni.navigateTo({ url: '/pages/login/index' })
        }, 300)
        return
      }
      post('/user/getScoreLogs', { uid: user.uid })
        .then((res) => {
          if (!res || Number(res.code) !== 200) {
            throw new Error((res && (res.msg || res.message)) || '获取记录失败')
          }
          const payload = res.data || res
          this.rows = ((payload && payload.rows) || []).map((item) => ({ ...item }))
        })
        .catch(() => {
          this.rows = []
          uni.showToast({ title: '获取记录失败', icon: 'none' })
        })
    }
  },
  onShow() {
    this.fetchLogs()
  }
}
</script>

<style lang="scss" scoped>
.score-record-container {
  min-height: 100vh;
  position: relative;
  padding: 24rpx;
  box-sizing: border-box;
}

.page-content {
  position: relative;
  z-index: 2;
}

.page-bg {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
	pointer-events: none;
}

.page-bg-mask {
  position: fixed;
  inset: 0;
  background: linear-gradient(180deg, rgba(242, 247, 255, 0.54), rgba(233, 243, 255, 0.62));
  z-index: 1;
	pointer-events: none;
}

.summary-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 18rpx;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.06);
}

.summary-title {
  display: block;
  font-size: 34rpx;
  color: #1e293b;
  font-weight: 700;
}

.summary-subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #64748b;
}

.empty {
  margin-top: 120rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  font-size: 80rpx;
  opacity: 0.6;
}

.empty-text {
  margin-top: 12rpx;
  font-size: 28rpx;
  color: #64748b;
}

.list {
  max-height: calc(100vh - 220rpx);
}

.record-item {
  background: #fff;
  border-radius: 18rpx;
  padding: 22rpx;
  margin-bottom: 14rpx;
  box-shadow: 0 6rpx 18rpx rgba(15, 23, 42, 0.05);
}

.record-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14rpx;
}

.record-score {
  font-size: 32rpx;
  font-weight: 700;
  color: #dc2626;
}

.record-time {
  font-size: 23rpx;
  color: #64748b;
}

.record-row {
  display: flex;
  justify-content: space-between;
  margin-top: 8rpx;
}

.label {
  font-size: 24rpx;
  color: #64748b;
}

.value {
  font-size: 24rpx;
  color: #1e293b;
}
</style>
