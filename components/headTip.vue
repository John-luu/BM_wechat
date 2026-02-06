<template>
	<view class="legend-container">
		<!-- 可选座位 -->
		<view class="legend-item">
			<view class="legend-icon available-icon">
				<text class="icon-symbol">✓</text>
			</view>
			<text class="legend-label">可选</text>
		</view>

		<!-- 使用中 -->
		<view class="legend-item">
			<view class="legend-icon occupied-icon">
				<text class="icon-symbol">✗</text>
			</view>
			<text class="legend-label">使用中</text>
		</view>

		<!-- 有约 -->
		<view class="legend-item">
			<view class="legend-icon reserved-icon">
				<text class="icon-symbol">⏰</text>
			</view>
			<text class="legend-label">有约</text>
		</view>

		<!-- 桌子 -->
		<view class="legend-item">
			<view class="legend-icon table-icon">
				<view class="table-inner"></view>
			</view>
			<text class="legend-label">桌子</text>
		</view>
	</view>
</template>

<script setup>
// 不需要导入 Element Plus 图标
</script>

<style lang="scss" scoped>
.legend-container {
	display: flex;
	justify-content: flex-end;
	align-items: center;
	padding: 20rpx 0;
	gap: 40rpx;
	background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 249, 250, 0.9) 100%);
	border-radius: 20rpx;
	backdrop-filter: blur(10rpx);
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
	margin: 20rpx;
	padding: 24rpx 32rpx;
	border: 1rpx solid rgba(0, 0, 0, 0.05);
}

.legend-item {
	display: flex;
	align-items: center;
	gap: 16rpx;
	transition: all 0.3s ease;

	&:active {
		transform: scale(0.95);
		opacity: 0.8;
	}
}

.legend-icon {
	width: 56rpx;
	height: 56rpx;
	border-radius: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	position: relative;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 100%);
		z-index: 1;
	}
}

// 可选座位图标
.available-icon {
	background: linear-gradient(135deg, #31af0a 0%, #2b9c09 100%);
	border: 2rpx solid rgba(49, 175, 10, 0.3);

	.icon-symbol {
		color: #fff;
		font-size: 28rpx;
		font-weight: 700;
		text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
		z-index: 2;
	}
}

// 使用中图标
.occupied-icon {
	background: linear-gradient(135deg, #d05c43 0%, #c04d34 100%);
	border: 2rpx solid rgba(208, 92, 67, 0.3);

	.icon-symbol {
		color: #fff;
		font-size: 28rpx;
		font-weight: 700;
		text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
		z-index: 2;
	}
}

// 有约图标
.reserved-icon {
	background: linear-gradient(135deg, #808080 0%, #666666 100%);
	border: 2rpx solid rgba(128, 128, 128, 0.3);

	.icon-symbol {
		color: #fff;
		font-size: 26rpx;
		font-weight: 700;
		text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
		z-index: 2;
	}
}

// 桌子图标
.table-icon {
	background: linear-gradient(135deg, #8b7355 0%, #6d5c46 100%);
	border: 2rpx solid rgba(139, 115, 85, 0.3);
	position: relative;

	.table-inner {
		width: 32rpx;
		height: 32rpx;
		background: linear-gradient(135deg, #a88c6a 0%, #8b7355 100%);
		border: 2rpx solid rgba(255, 255, 255, 0.3);
		border-radius: 6rpx;
		box-shadow: inset 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
		position: relative;
		z-index: 2;
	}
}

.legend-label {
	font-size: 26rpx;
	font-weight: 500;
	color: #333;
	white-space: nowrap;
	text-shadow: 0 1rpx 2rpx rgba(255, 255, 255, 0.5);
}

// 装饰性元素
.legend-container::after {
	content: '';
	position: absolute;
	top: -1rpx;
	left: 20rpx;
	right: 20rpx;
	height: 4rpx;
	background: linear-gradient(90deg, rgba(49, 175, 10, 0.3) 0%, rgba(208, 92, 67, 0.3) 33%, rgba(128, 128, 128, 0.3) 66%, rgba(139, 115, 85, 0.3) 100%);
	border-radius: 2rpx;
}

// 响应式调整
@media (max-width: 750rpx) {
	.legend-container {
		flex-wrap: wrap;
		justify-content: center;
		gap: 24rpx;
		padding: 20rpx;
	}

	.legend-item {
		flex: 0 0 calc(50% - 12rpx);
		justify-content: flex-start;
	}
}

// 动画效果
@keyframes iconPulse {
	0% {
		transform: scale(1);
	}
	50% {
		transform: scale(1.05);
	}
	100% {
		transform: scale(1);
	}
}

.legend-icon {
	animation: iconPulse 2s ease-in-out infinite;

	&:nth-child(1) {
		animation-delay: 0s;
	}

	&:nth-child(2) {
		animation-delay: 0.5s;
	}

	&:nth-child(3) {
		animation-delay: 1s;
	}

	&:nth-child(4) {
		animation-delay: 1.5s;
	}
}

// 悬停效果（小程序中通过 :active 模拟）
.legend-icon:active {
	animation: none;
	transform: scale(0.9);
}

// 光泽效果
.legend-icon::after {
	content: '';
	position: absolute;
	top: -50%;
	left: -50%;
	width: 200%;
	height: 200%;
	background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
	transform: rotate(45deg);
	animation: shine 3s infinite linear;
}

@keyframes shine {
	0% {
		transform: translateX(-100%) translateY(-100%) rotate(45deg);
	}
	100% {
		transform: translateX(100%) translateY(100%) rotate(45deg);
	}
}
</style>
