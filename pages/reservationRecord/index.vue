<template>
  <view class="record-container">
    <image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
    <view class="page-bg-mask"></view>
    <view class="page-content">

    <view class="header">
      <text class="title">我的预约记录</text>
         </view>

    <view v-if="rows.length === 0" class="empty">
      <text class="empty-icon">📭</text>
      <text class="empty-text">暂无预约记录</text>
    </view>

    <scroll-view v-else class="list" scroll-y="true">
      <view class="record-item" v-for="item in rows" :key="item.rid">
        <view class="row-top">
          <text class="seat">{{ getSeatLabel(item) }}</text>
          <text class="badge">已预约</text>
        </view>
        <view class="row-middle">
          <text class="label">日期</text>
          <text class="value">{{ getDate(item.startTime) }}</text>
        </view>
        <view class="row-middle">
          <text class="label">时间段</text>
          <text class="value">{{ getTimeRange(item.startTime, item.endTime) }}</text>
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
    getSeatLabel(item) {
      const area = [item.areaName, item.subName].filter(Boolean).join('')
      const pos = item.row && item.column ? `${item.row}排${item.column}列` : ''
      return `${area} ${pos}`
    },
    getDate(timestamp) {
      if (!timestamp) return ''
      const d = new Date(timestamp)
      const y = d.getFullYear()
      const m = (d.getMonth() + 1).toString().padStart(2, '0')
      const day = d.getDate().toString().padStart(2, '0')
      return `${y}-${m}-${day}`
    },
    getTimeRange(start, end) {
      if (!start || !end) return ''
      const fmt = (t) => {
        const d = new Date(t)
        const h = d.getHours().toString().padStart(2, '0')
        const m = d.getMinutes().toString().padStart(2, '0')
        return `${h}:${m}`
      }
      return `${fmt(start)} - ${fmt(end)}`
    },
    fetchReservations() {
      let userInfo = null
      try {
        userInfo = uni.getStorageSync('userInfo')
      } catch (e) {
        userInfo = null
      }
      if (!userInfo || !userInfo.uid) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => {
          uni.navigateTo({ url: '/pages/login/index' })
        }, 400)
        return
      }
      post('/user/getReservationByUid', { uid: userInfo.uid })
        .then((res) => {
          const list = res.rows || []
          // 按开始时间倒序
          list.sort((a, b) => (b.startTime || 0) - (a.startTime || 0))
          this.rows = list
        })
        .catch(() => {
          this.rows = []
        })
    }
  },
  onShow() {
    this.fetchReservations()
  }
}
</script>

<style lang="scss" scoped>
.record-container {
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

.header {
  margin-bottom: 24rpx;
}

.title {
  font-size: 34rpx;
  font-weight: 700;
  color: #2d3748;
}

.subtitle {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #718096;
}

.empty {
  margin-top: 80rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 16rpx;
  opacity: 0.5;
}

.empty-text {
  font-size: 28rpx;
  color: #718096;
}

.list {
  max-height: calc(100vh - 140rpx);
}

.record-item {
  background: #fff;
  border-radius: 18rpx;
  padding: 24rpx 20rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.row-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.seat {
  font-size: 28rpx;
  font-weight: 600;
  color: #2d3748;
}

.badge {
  font-size: 22rpx;
  color: #fff;
  padding: 4rpx 12rpx;
  border-radius: 16rpx;
  background: linear-gradient(135deg, #3f8ee8 0%, #58b5ee 100%);
}

.row-middle {
  display: flex;
  justify-content: space-between;
  margin-top: 6rpx;
}

.label {
  font-size: 24rpx;
  color: #718096;
}

.value {
  font-size: 24rpx;
  color: #2d3748;
}
</style>

