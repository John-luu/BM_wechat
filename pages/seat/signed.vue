<template>
	<view class="signed-container">
		<image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
		<view class="page-bg-mask"></view>
		<view class="page-content">

		<view class="success-card">
			<view class="icon-wrap">
				<view class="icon-circle">
					<text class="icon-check">✓</text>
				</view>
			</view>
			<view class="title">预约成功</view>
			<view class="subtitle">请按时前往图书馆签到入座</view>

			<view class="info-list" v-if="reservation && user">
				<view class="info-item">
					<text class="label">姓名</text>
					<text class="value">{{ user.username }}</text>
				</view>
				<view class="info-item">
					<text class="label">学号</text>
					<text class="value">{{ user.number }}</text>
				</view>
				<view class="info-item">
					<text class="label">预约座位</text>
					<text class="value">{{ seatLabel }}</text>
				</view>
				<view class="info-item">
					<text class="label">预约日期</text>
					<text class="value">{{ dateLabel }}</text>
				</view>
				<view class="info-item">
					<text class="label">预约时间段</text>
					<text class="value">{{ timeRangeLabel }}</text>
				</view>
				<view class="info-item" v-if="remainingFutureQuota !== null">
					<text class="label">你还可预约</text>
					<text class="value">{{ remainingFutureQuota }} 条</text>
				</view>
			</view>

			<view class="tips">
				<text class="tips-title">温馨提示：</text>
				<text class="tips-text">
					请在预约开始时间前后按要求完成签到与入座，若不能按时到达，请及时取消预约，以免影响信用分。
				</text>
			</view>

			<view class="btn-group">
				<view class="btn primary" @tap="goMine">
					<text>查看我的预约</text>
				</view>
				<view class="btn secondary" @tap="goHome">
					<text>返回座位预约</text>
				</view>
			</view>
		</view>
		</view>
	</view>
</template>

<script>
export default {
  data() {
    return {
      user: null,
			reservation: null,
			remainingFutureQuota: null
    }
  },
  computed: {
    seatLabel() {
      const r = this.reservation
      if (!r) return ''
      if (r.seatName) return r.seatName
      const area = [r.areaName, r.subName].filter(Boolean).join('')
      const pos = r.row && r.column ? `${r.row}排${r.column}列` : ''
      return `${area} ${pos}`
    },
    dateLabel() {
      if (!this.reservation || !this.reservation.startTime) return ''
      const d = new Date(this.reservation.startTime)
      const y = d.getFullYear()
      const m = (d.getMonth() + 1).toString().padStart(2, '0')
      const day = d.getDate().toString().padStart(2, '0')
      return `${y}-${m}-${day}`
    },
    timeRangeLabel() {
      if (!this.reservation || !this.reservation.startTime || !this.reservation.endTime) return ''
      const s = new Date(this.reservation.startTime)
      const e = new Date(this.reservation.endTime)
      const fmt = (d) => {
        const h = d.getHours().toString().padStart(2, '0')
        const m = d.getMinutes().toString().padStart(2, '0')
        return `${h}:${m}`
      }
      return `${fmt(s)} - ${fmt(e)}`
    }
  },
  methods: {
    loadUser() {
      try {
        this.user = uni.getStorageSync('userInfo') || null
      } catch (e) {
        this.user = null
      }
    },
    loadReservation() {
      try {
        // 在预约成功后，reservation 已在 reservation 页面里写入本地
        const raw = uni.getStorageSync('reservation')
        this.reservation = raw ? JSON.parse(raw) : null
      } catch (e) {
        this.reservation = null
      }
    },
		loadRemainingQuota() {
			try {
				const quota = uni.getStorageSync('remainingFutureQuota')
				this.remainingFutureQuota = quota === '' || quota === undefined || quota === null
					? null
					: Number(quota)
			} catch (e) {
				this.remainingFutureQuota = null
			}
		},
    goMine() {
      uni.switchTab({
        url: '/pages/mine/index'
      })
    },
    goHome() {
      uni.switchTab({
        url: '/pages/reservation/index'
      })
    }
  },
  onLoad() {
    this.loadUser()
    this.loadReservation()
		this.loadRemainingQuota()
  }
}
</script>

<style lang="scss" scoped>
.signed-container {
	min-height: 100vh;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 40rpx 32rpx;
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

.success-card {
	width: 100%;
	max-width: 700rpx;
	background: #fff;
	border-radius: 24rpx;
	padding: 40rpx 32rpx 32rpx;
	box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.15);
}

.icon-wrap {
	display: flex;
	justify-content: center;
	margin-bottom: 24rpx;
}

.icon-circle {
	width: 96rpx;
	height: 96rpx;
	border-radius: 50%;
	background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 24rpx rgba(56, 161, 105, 0.4);
}

.icon-check {
	font-size: 56rpx;
	color: #fff;
	font-weight: 700;
}

.title {
	text-align: center;
	font-size: 34rpx;
	font-weight: 700;
	color: #2d3748;
	margin-bottom: 8rpx;
}

.subtitle {
	text-align: center;
	font-size: 26rpx;
	color: #718096;
	margin-bottom: 30rpx;
}

.info-list {
	background: #f7fafc;
	border-radius: 18rpx;
	padding: 24rpx 20rpx;
	margin-bottom: 24rpx;
}

.info-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 10rpx 0;
}

.label {
	font-size: 26rpx;
	color: #4a5568;
}

.value {
	font-size: 28rpx;
	font-weight: 600;
	color: #2d3748;
}

.tips {
	margin-bottom: 28rpx;
}

.tips-title {
	font-size: 26rpx;
	font-weight: 600;
	color: #4a5568;
}

.tips-text {
	display: block;
	margin-top: 6rpx;
	font-size: 24rpx;
	color: #718096;
	line-height: 1.6;
}

.btn-group {
	display: flex;
	gap: 16rpx;
}

.btn {
	flex: 1;
	height: 80rpx;
	border-radius: 40rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	font-weight: 600;
}

.btn.primary {
	background: linear-gradient(135deg, #3f8ee8 0%, #58b5ee 100%);
	color: #fff;
}

.btn.secondary {
	background: #edf2f7;
	color: #4a5568;
}
</style>

