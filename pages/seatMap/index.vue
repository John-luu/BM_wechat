<template>
  <view class="seatmap-container">
    <image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
    <view class="page-bg-mask"></view>
    <view class="page-content">

    <view class="seatmap-header">
      <text class="seatmap-title">{{ subName }} · {{ rows }}×{{ columns }}</text>
    </view>
    <view class="seatmap-body" v-if="rows && columns">
      <view class="seatmap-tip" v-if="loading">
        <text class="tip-text">座位加载中…</text>
      </view>
      <view class="seatmap-tip error" v-else-if="loadError">
        <text class="tip-text">座位加载失败，请返回重试</text>
      </view>
      <scroll-view scroll-x="true" scroll-y="true" class="seatmap-scroll">
        <view :style="{ width: (columns * 82) + 'rpx', height: (rows * 82) + 'rpx' }">
          <Area :seat-rows="seatRows" :rows="rows" :columns="columns" @seatClick="onSeatClick">
          </Area>
        </view>
      </scroll-view>
    </view>
    <!-- 底部确认栏 -->
    <view class="seatmap-footer" v-if="rows && columns">
      <view class="footer-info">
        <text class="footer-label">已选座位</text>
        <text
          class="footer-value"
          :class="{ placeholder: !selectedSeatName }"
        >
          {{ selectedSeatName || '请点击一个可用座位' }}
        </text>
      </view>
      <view
        class="footer-btn"
        :class="{ disabled: !selectedSeatName }"
        @tap="confirmSeat"
      >
        <text class="footer-btn-text">确认座位</text>
      </view>
    </view>
    </view>
  </view>
</template>

<script>
import Area from '@/components/area.vue'
import { post } from '@/utils/request'
export default {
  components: { Area },
  data() {
    return {
      aid: null,
      subName: '',
      rows: 0,
      columns: 0,
      seatRows: [],
      currentIndex: -1,
      loading: false,
      loadError: false,
      selectedSeatName: '',
      startTime: null,
      endTime: null
    }
  },
  methods: {
    onSeatClick(index) {
      const seat = this.seatRows && this.seatRows[index]
      if (!seat) return
      // 只允许点击可用的椅子：type=0 且 state=0
      if (seat.type !== 0 || seat.state !== 0) {
        uni.showToast({ title: '该座位不可选', icon: 'none' })
        return
      }
      this.currentIndex = index
      this.selectedSeatName = this.subName + seat.row + seat.column
      console.log('[SeatMap] seat click index:', index, seat)
    },
    confirmSeat() {
      if (this.currentIndex < 0 || !this.seatRows || !this.seatRows[this.currentIndex]) {
        uni.showToast({ title: '请先选择座位', icon: 'none' })
        return
      }
      // 再次校验登录状态，防止用户未登录直接进入选座页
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
      const seat = this.seatRows[this.currentIndex]
      const seatName = this.subName + seat.row + seat.column
      console.log('[SeatMap] confirmSeat seatName:', seatName, 'index:', this.currentIndex)
      // 使用本地存储把选中结果带回上一页，避免 eventChannel 兼容性问题
      try {
        uni.setStorageSync('selectedSeatFromMap', {
          seat,
          index: this.currentIndex,
          seatName
        })
      } catch (e) {}
      const eventChannel = this.getOpenerEventChannel && this.getOpenerEventChannel()
      if (eventChannel) {
        // 如果 eventChannel 可用，仍然发一下，双保险
        eventChannel.emit('selectSeat', { seat, index: this.currentIndex, seatName })
      }
      uni.navigateBack()
    }
  },
  onLoad(query) {
    this.aid = Number(query.aid || 0)
    this.subName = query.subName ? decodeURIComponent(query.subName) : ''
    this.rows = Number(query.rows || 0)
    this.columns = Number(query.columns || 0)
    this.startTime = query.start ? Number(query.start) : null
    this.endTime = query.end ? Number(query.end) : null
    console.log('[SeatMap] onLoad aid:', this.aid, 'rows:', this.rows, 'columns:', this.columns)
    if (!this.aid || !this.rows || !this.columns) {
      uni.showToast({ title: '区域信息无效', icon: 'none' })
      return
    }
    this.loading = true
    this.loadError = false
    post('/public/getAreaSeats', {
      area: this.aid,
      startTime: this.startTime,
      endTime: this.endTime
    })
      .then((res) => {
        this.seatRows = res.rows || []
        console.log('[SeatMap] loaded seatRows:', this.seatRows.length)
      })
      .catch(() => {
        this.seatRows = []
        this.loadError = true
        console.log('[SeatMap] load seatRows failed')
      })
      .finally(() => {
        this.loading = false
      })
  }
}
</script>

<style lang="scss" scoped>
.seatmap-container {
  min-height: 100vh;
  position: relative;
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
.seatmap-header {
  padding: 24rpx 32rpx;
  background: #fff;
  border-bottom: 1rpx solid #e5e5ea;
}
.seatmap-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #2d3748;
}
.seatmap-body {
  padding: 24rpx;
}
.seatmap-tip {
  padding: 20rpx 8rpx;
}
.seatmap-tip.error .tip-text {
  color: #ff3b30;
}
.tip-text {
  font-size: 26rpx;
  color: #8e8e93;
}
.seatmap-scroll {
  width: 100%;
  height: calc(100vh - 260rpx);
  background: #fff;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 20rpx rgba(24, 71, 118, 0.08);
}
.seatmap-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 16rpx 24rpx 32rpx;
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.08);
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.footer-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.footer-label {
  font-size: 28rpx;
  font-weight: 500;
  color: #1d1d1f;
}
.footer-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #3f8ee8;
}
.footer-value.placeholder {
  color: #8e8e93;
  font-weight: 400;
}
.footer-btn {
  height: 80rpx;
  border-radius: 40rpx;
  background: linear-gradient(135deg, #2b7de9 0%, #4ca0f1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(43,125,233,0.26);
}
.footer-btn.disabled {
  opacity: 0.5;
}
.footer-btn-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #fff;
}
</style>
