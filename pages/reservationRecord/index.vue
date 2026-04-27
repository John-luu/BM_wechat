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
          <text class="badge">{{ getStateText(item.state) }}</text>
        </view>
        <view class="row-middle">
          <text class="label">日期</text>
          <text class="value">{{ getDate(item.startTime) }}</text>
        </view>
        <view class="row-middle">
          <text class="label">时间段</text>
          <text class="value">{{ getTimeRange(item.startTime, item.endTime) }}</text>
        </view>
        <view class="row-action" v-if="Number(item.state) === 0">
          <view
            class="cancel-btn"
            :class="{ disabled: !canCancel(item) }"
            @tap="handleCancel(item)"
          >
            {{ canCancel(item) ? '取消预约' : '不可取消' }}
          </view>
        </view>
        <view class="cancel-tip" v-if="Number(item.state) === 0 && !canCancel(item)">
          {{ getCancelTip(item) }}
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
    toMillis(value) {
      if (!value) return 0
      if (typeof value === 'number') return value
      if (value instanceof Date) return value.getTime()
      const raw = String(value).trim()
      if (!raw) return 0
      if (/^\d+$/.test(raw)) return Number(raw)
      const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T')
      const t = new Date(normalized).getTime()
      if (!Number.isNaN(t)) return t
      const fallback = new Date(raw.replace(/-/g, '/')).getTime()
      return Number.isNaN(fallback) ? 0 : fallback
    },
    getStateText(state) {
      const code = Number(state)
      if (code === 0) return '待签到'
      if (code === 1) return '使用中'
      if (code === 2) return '未签到'
      if (code === 3) return '暂离'
      if (code === 4) return '暂离超时'
      if (code === 5) return '已取消'
      if (code === -1) return '已完成'
      return '已预约'
    },
    getSeatLabel(item) {
      const area = [item.areaName, item.subName].filter(Boolean).join('')
      const pos = item.row && item.column ? `${item.row}排${item.column}列` : ''
      return `${area} ${pos}`
    },
    getDate(timestamp) {
      if (!timestamp) return ''
      const ms = this.toMillis(timestamp)
      if (!ms) return ''
      const d = new Date(ms)
      const y = d.getFullYear()
      const m = (d.getMonth() + 1).toString().padStart(2, '0')
      const day = d.getDate().toString().padStart(2, '0')
      return `${y}-${m}-${day}`
    },
    getTimeRange(start, end) {
      if (!start || !end) return ''
      const fmt = (t) => {
        const ms = this.toMillis(t)
        if (!ms) return '--:--'
        const d = new Date(ms)
        const h = d.getHours().toString().padStart(2, '0')
        const m = d.getMinutes().toString().padStart(2, '0')
        return `${h}:${m}`
      }
      return `${fmt(start)} - ${fmt(end)}`
    },
    canCancel(item) {
      if (Number(item.state) !== 0) return false
      const startTime = this.toMillis(item.startTime)
      if (!startTime) return false
      const now = Date.now()
      const twoHoursMillis = 2 * 60 * 60 * 1000
      if (startTime <= now) return false
      return startTime - now >= twoHoursMillis
    },
    getCancelTip(item) {
      const startTime = this.toMillis(item.startTime)
      if (!startTime) return '时间信息异常，无法取消'
      const now = Date.now()
      if (startTime <= now) return '预约已开始，无法取消'
      return '距离开始不足2小时，无法取消'
    },
    handleCancel(item) {
      if (!this.canCancel(item)) {
        uni.showToast({ title: this.getCancelTip(item), icon: 'none' })
        return
      }

      let userInfo = null
      try {
        userInfo = uni.getStorageSync('userInfo')
      } catch (e) {
        userInfo = null
      }
      if (!userInfo || !userInfo.uid) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        return
      }

      uni.showModal({
        title: '确认取消',
        content: '确认取消该预约吗？',
        success: (modalRes) => {
          if (!modalRes.confirm) return

          uni.showLoading({ title: '处理中...', mask: true })
          post('/user/cancelReservation', {
            uid: userInfo.uid,
            rid: item.rid
          })
            .then((res) => {
              uni.hideLoading()
              if (res && Number(res.code) === 200) {
                uni.showToast({ title: '取消成功', icon: 'success' })
                this.fetchReservations()
              } else {
                uni.showToast({ title: (res && (res.msg || res.message)) || '取消失败', icon: 'none' })
              }
            })
            .catch(() => {
              uni.hideLoading()
              uni.showToast({ title: '取消失败，请重试', icon: 'none' })
            })
        }
      })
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
          if (!res || Number(res.code) !== 200) {
            throw new Error((res && (res.msg || res.message)) || '获取预约记录失败')
          }
          const list = res.rows || []
          // 按开始时间倒序
          list.sort((a, b) => this.toMillis(b.startTime) - this.toMillis(a.startTime))
          this.rows = list
        })
        .catch((error) => {
          uni.showToast({ title: error.message || '获取预约记录失败', icon: 'none' })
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

.row-action {
  margin-top: 14rpx;
  display: flex;
  justify-content: flex-end;
}

.cancel-btn {
  min-width: 140rpx;
  height: 52rpx;
  line-height: 52rpx;
  text-align: center;
  font-size: 22rpx;
  border-radius: 26rpx;
  color: #fff;
  background: linear-gradient(135deg, #e53e3e 0%, #f56565 100%);
}

.cancel-btn.disabled {
  background: #cbd5e0;
  color: #fff;
}

.cancel-tip {
  margin-top: 8rpx;
  text-align: right;
  font-size: 22rpx;
  color: #e53e3e;
}
</style>

