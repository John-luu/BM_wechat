<template>
	<view class="navbar" @tap="$emit('tap')">
		<!-- 左侧返回按钮 -->
		<view class="left" v-if="left" @tap="handleLeftClick">
			<text class="back-icon">‹</text>
			<!-- 或者使用 uni-icons -->
			<!-- <uni-icons type="back" size="24" color="#000"></uni-icons> -->
		</view>

		<!-- 左侧自定义插槽 -->
		<view class="left" v-if="$slots.left">
			<slot name="left"></slot>
		</view>

		<!-- 中间标题 -->
		<view class="center">{{ title }}</view>

		<!-- 右侧自定义插槽 -->
		<view class="right" v-if="$slots.right">
			<slot name="right"></slot>
		</view>
	</view>
</template>

<script setup>
import { defineEmits } from 'vue';

const props = defineProps({
	title: {
		type: String,
		default: ''
	},
	left: {
		type: Boolean,
		default: true
	}
});

const emit = defineEmits(['tap']);

const handleLeftClick = () => {
	uni.navigateBack({ delta: 1 });
};
</script>

<style lang="scss" scoped>
.navbar {
	position: sticky;
	top: 0;
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 88rpx;
	padding: 0 32rpx;
	background: #ffffff;
	box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
	border-bottom: 1rpx solid #f2f2f7;
}

.left {
	display: flex;
	align-items: center;
	justify-content: flex-start;
	flex: 0 0 auto;

	.back-icon {
		font-size: 36rpx;
		font-weight: bold;
		color: #000;
		line-height: 1;
	}
}

.center {
	flex: 1;
	text-align: center;
	font-size: 34rpx;
	font-weight: 600;
	color: #000;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	padding: 0 32rpx;
}

.right {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	flex: 0 0 auto;
}
</style>
