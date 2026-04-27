<template>
	<view class="mine-container">
		<image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
		<view class="page-bg-mask"></view>
		<view class="page-content">

		<!-- 用户信息卡片 -->
		<!-- <view class="user-card" v-if="user.uid"> -->
		<view class="user-card">
			<view class="user-header" @tap="goAccountCenter">
				<view class="user-avatar">
					<text class="avatar-text">{{ getUserInitial }}</text>
				</view>
				<view class="user-info">
					<view class="user-name">{{ user.username || '匿名用户' }}</view>
					<view class="user-id">学号: {{ user.number }}</view>
				</view>
				<text class="entry-arrow">›</text>
			</view>

			<!-- 信用分展示 -->
			<view class="score-section" @tap="goScoreLogs">
				<view class="score-label">
					<text class="score-icon">⭐</text>
					<text class="score-text">信用分</text>
				</view>
				<view class="score-value">
					<view class="score-number">{{ score }}</view>
					<view class="score-unit">分</view>
				</view>
				<text class="entry-arrow">›</text>
			</view>

			<!-- 信用分进度条 -->
			<view class="score-progress">
				<view class="progress-bar">
					<view class="progress-fill" :style="{ width: `${Math.min(score, 100)}%` }" :class="getScoreClass"></view>
				</view>
				<view class="progress-labels">
					<text class="progress-label">0</text>
					<text class="progress-label">50</text>
					<text class="progress-label">100</text>
				</view>
			</view>
		</view>

		<view class="scan-card">
			<view class="scan-main">
				<view class="scan-left">
					<text class="scan-icon">📷</text>
					<view>
						<view class="scan-title">预约扫码签到</view>
						<view class="scan-subtitle">到预约时间后，扫码座位二维码完成签到</view>
					</view>
				</view>
				<view class="scan-btn" @tap.stop="scanToSign">立即扫码</view>
			</view>
		</view>

		<!-- 预约记录（卡片中只展示最新几条，可点击查看全部） -->
		<view class="reservation-card" @tap="goReservationRecord">
			<view class="card-header">
				<text class="header-icon">📅</text>
				<text class="header-title">我的预约记录</text>
			</view>

			<!-- 空状态 -->
			<view class="empty-state" v-if="rows.length === 0">
				<text class="empty-icon">📭</text>
				<text class="empty-text">暂无预约记录</text>
				<text class="empty-tip">快去预约座位吧</text>
			</view>

			<!-- 预约列表（只显示最近几条） -->
			<view class="reservation-list" v-else>
				<view class="reservation-item" v-for="item in latestRows" :key="item.rid">
					<view class="item-main">
						<view class="location-info">
							<text class="location-icon">📍</text>
							<text class="location-text">{{ item.areaName || '区域' }} {{ item.subName || '' }} {{ item.row || '' }}排{{ item.column || '' }}列</text>
						</view>
						<view class="time-info">
							<text class="time-icon">🕐</text>
							<text class="time-text">{{ getTime(item.startTime) }} - {{ getTime(item.endTime) }}</text>
						</view>
					</view>
					<view class="item-status">
						<view class="status-badge">已预约</view>
					</view>
				</view>
			</view>
		</view>
    
		</view>
	</view>
</template>

<script>
import { post } from '@/utils/request'
export default {
  data() {
    return {
      user: {},
      rows: [],
	  score: 100
    }
  },
  computed: {
    getUserInitial() {
      const name = this.user.username || ''
      return name.charAt(0).toUpperCase() || 'U'
    },
    getScoreClass() {
      if (this.score >= 80) return 'score-high'
      if (this.score >= 60) return 'score-medium'
      return 'score-low'
    },
    // 最新的预约记录（卡片内只展示前 3 条）
    latestRows() {
      if (!this.rows || !this.rows.length) return []
      return this.rows.slice(0, 3)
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
    getUser() {
      try {
        const userInfo = uni.getStorageSync('userInfo')
        return userInfo || {}
      } catch (e) {
        return {}
      }
    },
    getTime(timestamp) {
      if (!timestamp) return ''
			const ms = this.toMillis(timestamp)
			if (!ms) return ''
			const date = new Date(ms)
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes() === 0 ? '00' : '30'
      return `${hours}:${minutes}`
    },
    fetchScore() {
      post('/user/getScore', {
        uid: this.user.uid
      })
        .then((res) => {
					if (!res || Number(res.code) !== 200) {
						throw new Error((res && (res.msg || res.message)) || '获取信用分失败')
					}
					const payload = res.data || res
					if (payload && payload.score !== undefined && payload.score !== null) {
						this.score = Number(payload.score)
					}
        })
        .catch((error) => {
          console.error('获取信用分失败:', error)
        })
    },
    fetchReservations() {
      if (!this.user || !this.user.uid) return
      post('/user/getReservationByUid', { uid: this.user.uid })
        .then((res) => {
					if (!res || Number(res.code) !== 200) {
						throw new Error((res && (res.msg || res.message)) || '获取预约记录失败')
					}
          const list = res.rows || []
          // 按开始时间倒序，最新的排前面
					list.sort((a, b) => this.toMillis(b.startTime) - this.toMillis(a.startTime))
          this.rows = list
        })
				.catch((error) => {
					console.error('获取预约记录失败:', error)
          this.rows = []
        })
    },
    goReservationRecord() {
      uni.navigateTo({
        url: '/pages/reservationRecord/index'
      })
    },
		goAccountCenter() {
			uni.navigateTo({
				url: '/pages/account/index'
			})
    },
		goScoreLogs() {
			uni.navigateTo({
				url: '/pages/scoreRecord/index'
			})
    },
		scanToSign() {
			if (!this.user || !this.user.uid) {
				uni.showToast({ title: '请先登录', icon: 'none' })
				return
			}

			uni.scanCode({
				onlyFromCamera: true,
				scanType: ['qrCode'],
				success: (scanRes) => {
					const qrPayload = String(scanRes.result || '').trim()
					if (!qrPayload) {
						uni.showToast({ title: '二维码内容为空', icon: 'none' })
						return
					}
					uni.showLoading({ title: '签到校验中...', mask: true })
					post('/user/scanSignIn', {
						uid: this.user.uid,
						qrPayload
					})
						.then((res) => {
							uni.hideLoading()
							if (res && res.code === 200) {
								uni.showToast({ title: '签到成功', icon: 'success' })
								this.fetchReservations()
							} else {
								uni.showToast({ title: (res && (res.msg || res.message)) || '签到失败', icon: 'none' })
							}
						})
						.catch(() => {
							uni.hideLoading()
							uni.showToast({ title: '签到失败，请重试', icon: 'none' })
						})
				},
				fail: () => {
					// 用户取消扫码时不提示错误
				}
			})
    }
  },
  onShow() {
    this.user = this.getUser()
    if (this.user && this.user.uid) {
      this.fetchScore()
      this.fetchReservations()
    }
  }
}
</script>

<style lang="scss" scoped>
.mine-container {
	min-height: 100vh;
	position: relative;
	padding-bottom: 100rpx;
	// 添加滚动
	overflow-x: hidden;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch; // 移动端弹性滚动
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

// 自定义导航栏
.custom-navbar {
	height: 88rpx;
	padding: 0 32rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	z-index: 10;
}

.nav-title {
	font-size: 34rpx;
	font-weight: 600;
	color: #fff;
	text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

// 用户卡片
.user-card {
	background: #fff;
	border-radius: 24rpx;
	margin: 32rpx;
	padding: 40rpx;
	box-shadow: 0 10rpx 30rpx rgba(24, 71, 118, 0.12);
	position: relative;
	overflow: hidden;
	z-index: 1;

	&::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 8rpx;
		background: linear-gradient(90deg, #3f8ee8 0%, #5eb6ef 100%);
	}
}

.user-header {
	display: flex;
	align-items: center;
	margin-bottom: 40rpx;
}

.entry-arrow {
	font-size: 44rpx;
	line-height: 1;
	color: #a0aec0;
	margin-left: 12rpx;
}

.user-avatar {
	width: 120rpx;
	height: 120rpx;
	border-radius: 50%;
	background: linear-gradient(135deg, #3f8ee8 0%, #5eb6ef 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 24rpx;
	box-shadow: 0 8rpx 24rpx rgba(43, 125, 233, 0.22);
}

.avatar-text {
	font-size: 48rpx;
	font-weight: 600;
	color: #fff;
}

.user-info {
	flex: 1;
}

.user-name {
	font-size: 36rpx;
	font-weight: 600;
	color: #1a202c;
	margin-bottom: 8rpx;
}

.user-id {
	font-size: 26rpx;
	color: #718096;
}

// 信用分展示
.score-section {
	display: flex;
	justify-content: flex-start;
	align-items: center;
	margin-bottom: 24rpx;
	padding-bottom: 24rpx;
	border-bottom: 1rpx solid #e2e8f0;
}

.score-label {
	display: flex;
	align-items: center;
}

.score-icon {
	font-size: 32rpx;
	margin-right: 12rpx;
}

.score-text {
	font-size: 28rpx;
	font-weight: 500;
	color: #4a5568;
}

.score-value {
	display: flex;
	align-items: baseline;
	margin-left: auto;
}

.score-number {
	font-size: 48rpx;
	font-weight: 700;
	color: #3f8ee8;
	margin-right: 8rpx;
}

.score-unit {
	font-size: 24rpx;
	color: #a0aec0;
}

// 进度条
.score-progress {
	margin-top: 20rpx;
}

.progress-bar {
	height: 16rpx;
	background: #edf2f7;
	border-radius: 8rpx;
	overflow: hidden;
	margin-bottom: 16rpx;
}

.progress-fill {
	height: 100%;
	border-radius: 8rpx;
	transition: width 0.8s ease;

	&.score-high {
		background: linear-gradient(90deg, #48bb78 0%, #38a169 100%);
	}

	&.score-medium {
		background: linear-gradient(90deg, #ed8936 0%, #dd6b20 100%);
	}

	&.score-low {
		background: linear-gradient(90deg, #f56565 0%, #e53e3e 100%);
	}
}

.progress-labels {
	display: flex;
	justify-content: space-between;
}

.progress-label {
	font-size: 22rpx;
	color: #a0aec0;
}

// 预约记录卡片
.reservation-card {
	background: #fff;
	border-radius: 24rpx;
	margin: 32rpx;
	padding: 32rpx;
	box-shadow: 0 8rpx 24rpx rgba(24, 71, 118, 0.1);
}

.scan-card {
	background: #fff;
	border-radius: 24rpx;
	margin: 32rpx;
	padding: 28rpx;
	box-shadow: 0 8rpx 24rpx rgba(24, 71, 118, 0.1);
}

.scan-main {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20rpx;
}

.scan-left {
	display: flex;
	align-items: center;
	gap: 14rpx;
	flex: 1;
}

.scan-icon {
	font-size: 40rpx;
}

.scan-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #2d3748;
}

.scan-subtitle {
	margin-top: 6rpx;
	font-size: 23rpx;
	color: #718096;
}

.scan-btn {
	height: 64rpx;
	line-height: 64rpx;
	padding: 0 24rpx;
	border-radius: 32rpx;
	background: linear-gradient(135deg, #3f8ee8 0%, #58b5ee 100%);
	color: #fff;
	font-size: 24rpx;
	font-weight: 600;
	white-space: nowrap;
}


.card-header {
	display: flex;
	align-items: center;
	margin-bottom: 32rpx;
	padding-bottom: 24rpx;
	border-bottom: 1rpx solid #e2e8f0;
}

.header-icon {
	font-size: 32rpx;
	margin-right: 16rpx;
}

.header-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #2d3748;
}

// 空状态
.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 60rpx 0;
}

.empty-icon {
	font-size: 80rpx;
	margin-bottom: 24rpx;
	opacity: 0.5;
}

.empty-text {
	font-size: 28rpx;
	color: #718096;
	margin-bottom: 12rpx;
}

.empty-tip {
	font-size: 24rpx;
	color: #a0aec0;
}

// 预约列表
.reservation-list {
	.reservation-item {
		background: #f7fafc;
		border-radius: 16rpx;
		padding: 32rpx;
		margin-bottom: 24rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
		transition: all 0.3s ease;
		border-left: 6rpx solid #3f8ee8;

		&:active {
			transform: translateY(-2rpx);
			background: #edf2f7;
		}

		&:last-child {
			margin-bottom: 0;
		}
	}

	.item-main {
		flex: 1;
	}

	.location-info {
		display: flex;
		align-items: center;
		margin-bottom: 16rpx;
	}

	.location-icon {
		font-size: 24rpx;
		margin-right: 12rpx;
		color: #3f8ee8;
	}

	.location-text {
		font-size: 28rpx;
		font-weight: 500;
		color: #2d3748;
	}

	.time-info {
		display: flex;
		align-items: center;
	}

	.time-icon {
		font-size: 24rpx;
		margin-right: 12rpx;
		color: #718096;
	}

	.time-text {
		font-size: 24rpx;
		color: #718096;
	}

	.item-status {
		margin-left: 24rpx;
	}

	.status-badge {
		background: linear-gradient(135deg, #3f8ee8 0%, #58b5ee 100%);
		color: #fff;
		font-size: 22rpx;
		padding: 8rpx 16rpx;
		border-radius: 20rpx;
		font-weight: 500;
	}
}

// 装饰元素
.decoration {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	pointer-events: none;
	z-index: 0;
}

.decoration-circle {
	position: absolute;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.05);
}

.circle-1 {
	width: 300rpx;
	height: 300rpx;
	top: -150rpx;
	right: -150rpx;
}

.circle-2 {
	width: 200rpx;
	height: 200rpx;
	bottom: 200rpx;
	left: -100rpx;
}

.circle-3 {
	width: 150rpx;
	height: 150rpx;
	bottom: -75rpx;
	right: 100rpx;
}

// 动画效果
@keyframes fadeInUp {
	from {
		opacity: 0;
		transform: translateY(30rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.user-card {
	animation: fadeInUp 0.6s ease;
}

.reservation-card {
	animation: fadeInUp 0.6s ease 0.2s both;
}
</style>
