<template>
	<view class="mine-container">
		<!-- 用户信息卡片 -->
		<!-- <view class="user-card" v-if="user.uid"> -->
		<view class="user-card">
			<view class="user-header">
				<view class="user-avatar">
					<text class="avatar-text">{{ getUserInitial }}</text>
				</view>
				<view class="user-info">
					<view class="user-name">{{ user.username || '匿名用户' }}</view>
					<view class="user-id">学号: {{ user.uid }}</view>
				</view>
			</view>

			<!-- 信用分展示 -->
			<view class="score-section">
				<view class="score-label">
					<text class="score-icon">⭐</text>
					<text class="score-text">信用分</text>
				</view>
				<view class="score-value">
					<view class="score-number">{{ score }}</view>
					<view class="score-unit">分</view>
				</view>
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

		<!-- 预约记录 -->
		<view class="reservation-card">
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

			<!-- 预约列表 -->
			<view class="reservation-list" v-else>
				<view class="reservation-item" v-for="item in rows" :key="item.rid">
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
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { get, post } from '@/utils/request';

// 响应式数据
const user = ref({});
const rows = ref([]);
const score = ref(100);

// 获取用户信息（根据你的实际逻辑调整）
const getUser = () => {
	try {
		const userInfo = uni.getStorageSync('userInfo');
		return userInfo || {};
	} catch (e) {
		return {};
	}
};

// 计算用户名字首字母（用于头像）
const getUserInitial = computed(() => {
	const name = user.value.username || '';
	return name.charAt(0).toUpperCase() || 'U';
});

// 计算信用分类别（用于样式）
const getScoreClass = computed(() => {
	if (score.value >= 80) return 'score-high';
	if (score.value >= 60) return 'score-medium';
	return 'score-low';
});

// 格式化时间
const getTime = (timestamp) => {
	if (!timestamp) return '';
	const date = new Date(timestamp);
	const hours = date.getHours().toString().padStart(2, '0');
	const minutes = date.getMinutes() === 0 ? '00' : '30';
	return `${hours}:${minutes}`;
};

// 获取信用分
const fetchScore = async () => {
	try {
		const res = await post('/user/getScore', {
			uid: user.value.uid
		});
		if (res.score !== undefined) {
			score.value = res.score;
		}
	} catch (error) {
		console.error('获取信用分失败:', error);
	}
};

// 页面显示时执行
onShow(() => {
	user.value = getUser();
	if (user.value && user.value.uid) {
		fetchScore();
		// 这里可以添加获取预约记录的逻辑
		// fetchReservations()
	}
});

// 如果需要获取预约记录
// const fetchReservations = async () => {
//   try {
//     const res = await post('/user/getReservations', {
//       uid: user.value.uid
//     })
//     rows.value = res.rows || []
//   } catch (error) {
//     console.error('获取预约记录失败:', error)
//   }
// }
</script>

<style lang="scss" scoped>
.mine-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	padding-bottom: 100rpx;
	// 添加滚动
	overflow-y: auto;
	-webkit-overflow-scrolling: touch; // 移动端弹性滚动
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
	box-shadow: 0 12rpx 48rpx rgba(0, 0, 0, 0.15);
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
		background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
	}
}

.user-header {
	display: flex;
	align-items: center;
	margin-bottom: 40rpx;
}

.user-avatar {
	width: 120rpx;
	height: 120rpx;
	border-radius: 50%;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 24rpx;
	box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.3);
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
	justify-content: space-between;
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
}

.score-number {
	font-size: 48rpx;
	font-weight: 700;
	color: #667eea;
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
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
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
		border-left: 6rpx solid #667eea;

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
		color: #667eea;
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
		background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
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
