<template>
	<view class="publish-container">
		<!-- 发布表单 -->
		<view class="form-card">
			<!-- 标题输入 -->
			<view class="input-group">
				<view class="input-label">
					<text class="label-text">标题</text>
					<text class="label-required">*</text>
				</view>
				<input class="title-input" v-model="titleStr" placeholder="请输入标题" placeholder-class="placeholder" maxlength="30" :focus="false" />
				<view class="word-count">{{ titleStr.length }}/30</view>
			</view>

			<!-- 分割线 -->
			<view class="divider"></view>

			<!-- 内容输入 -->
			<view class="input-group">
				<view class="input-label">
					<text class="label-text">正文</text>
					<text class="label-required">*</text>
				</view>
				<textarea
					class="content-textarea"
					v-model="contentStr"
					placeholder="请输入正文内容"
					placeholder-class="placeholder"
					maxlength="500"
					:auto-height="true"
					:show-confirm-bar="false"
					:adjust-position="true"
				/>
				<view class="word-count">{{ contentStr.length }}/500</view>
			</view>
		</view>

		<!-- 操作按钮 -->
		<view class="action-bar">
			<view class="publish-btn" :class="{ disabled: !canPublish }" @tap="handleSubmit">
				<text class="btn-text">发布帖子</text>
				<text class="btn-icon">📤</text>
			</view>
		</view>

		<!-- 提示信息 -->
		<view class="tips-section">
			<view class="tip-item">
				<text class="tip-icon">💡</text>
				<text class="tip-text">标题要简洁明了，突出主题</text>
			</view>
			<view class="tip-item">
				<text class="tip-icon">📝</text>
				<text class="tip-text">正文内容尽量详细清晰</text>
			</view>
			<view class="tip-item">
				<text class="tip-icon">🔒</text>
				<text class="tip-text">发布后无法删除，请谨慎填写</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { get, post } from '@/utils/request';

// 响应式数据
const titleStr = ref('');
const contentStr = ref('');

// 计算属性：是否可以发布
const canPublish = computed(() => {
	return titleStr.value.trim().length > 0 && contentStr.value.trim().length > 0;
});

// 返回上一页
const goBack = () => {
	uni.navigateBack();
};

// 获取用户信息（根据你的实际逻辑调整）
const getUserInfo = () => {
	// 这里根据你的实际用户系统调整
	// 示例：从本地存储获取用户信息
	try {
		const userInfo = uni.getStorageSync('userInfo');
		return userInfo || { uid: '' };
	} catch (e) {
		return { uid: '' };
	}
};

// 提交发布
const handleSubmit = async () => {
	if (!canPublish.value) {
		uni.showToast({
			title: '请填写标题和内容',
			icon: 'none',
			duration: 2000
		});
		return;
	}

	// 显示加载中
	uni.showLoading({
		title: '发布中...',
		mask: true
	});

	try {
		const userInfo = getUserInfo();

		const res = await post('/forum/insertArticle', {
			uid: userInfo.uid || '',
			title: titleStr.value.trim(),
			content: contentStr.value.trim()
		});

		// 发布成功
		uni.hideLoading();
		uni.showToast({
			title: '发布成功',
			icon: 'success',
			duration: 1500
		});

		// 延迟返回，让用户看到成功提示
		setTimeout(() => {
			uni.navigateBack({
				delta: 1
			});
		}, 1500);
	} catch (error) {
		console.error('发布失败:', error);
		uni.hideLoading();
		uni.showToast({
			title: '发布失败，请重试',
			icon: 'error',
			duration: 2000
		});
	}
};

// 页面加载
onLoad(() => {
	// 页面加载时的逻辑（如果有）
});
</script>

<style lang="scss" scoped>
.publish-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
	padding-bottom: 100rpx;
}

// 自定义导航栏
.custom-navbar {
	height: 88rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 32rpx;
	color: #fff;
	position: sticky;
	top: 0;
	z-index: 100;
}

.nav-left {
	display: flex;
	align-items: center;
	font-size: 28rpx;

	.nav-icon {
		font-size: 36rpx;
		margin-right: 8rpx;
	}

	.nav-back {
		font-weight: 500;
	}
}

.nav-title {
	font-size: 32rpx;
	font-weight: 600;
}

.nav-right {
	width: 120rpx;
}

// 表单卡片
.form-card {
	background: #fff;
	border-radius: 24rpx;
	margin: 32rpx;
	padding: 40rpx;
	box-shadow: 0 8rpx 32rpx rgba(102, 126, 234, 0.15);
	position: relative;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 4rpx;
		background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
	}
}

.input-group {
	margin-bottom: 40rpx;
	position: relative;

	&:last-child {
		margin-bottom: 0;
	}
}

.input-label {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.label-text {
	font-size: 30rpx;
	font-weight: 600;
	color: #2d3748;
	margin-right: 8rpx;
}

.label-required {
	color: #f56565;
	font-size: 28rpx;
}

.title-input {
	width: 100%;
	height: 80rpx;
	padding: 0 24rpx;
	font-size: 28rpx;
	color: #1a202c;
	background: #f7fafc;
	border-radius: 16rpx;
	border: 2rpx solid #e2e8f0;
	transition: all 0.3s ease;

	&:focus {
		border-color: #667eea;
		background: #fff;
		box-shadow: 0 0 0 3rpx rgba(102, 126, 234, 0.1);
	}
}

.content-textarea {
	width: 100%;
	min-height: 300rpx;
	padding: 24rpx;
	font-size: 28rpx;
	line-height: 1.5;
	color: #1a202c;
	background: #f7fafc;
	border-radius: 16rpx;
	border: 2rpx solid #e2e8f0;
	transition: all 0.3s ease;

	&:focus {
		border-color: #667eea;
		background: #fff;
		box-shadow: 0 0 0 3rpx rgba(102, 126, 234, 0.1);
	}
}

.placeholder {
	color: #a0aec0;
	font-size: 28rpx;
}

.word-count {
	text-align: right;
	font-size: 24rpx;
	color: #a0aec0;
	margin-top: 12rpx;
}

.divider {
	height: 2rpx;
	background: linear-gradient(90deg, transparent, #e2e8f0, transparent);
	margin: 40rpx 0;
}

// 操作按钮
.action-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #fff;
	padding: 20rpx 32rpx;
	box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
	z-index: 10;
}

.publish-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 44rpx;
	transition: all 0.3s ease;

	&.disabled {
		opacity: 0.6;
		filter: grayscale(0.3);
	}

	&:active:not(.disabled) {
		transform: scale(0.98);
		opacity: 0.9;
	}
}

.btn-text {
	font-size: 32rpx;
	font-weight: 600;
	color: #fff;
	margin-right: 12rpx;
}

.btn-icon {
	font-size: 36rpx;
	color: #fff;
}

// 提示信息
.tips-section {
	margin: 40rpx 32rpx;
	padding: 32rpx;
	background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
	border-radius: 20rpx;
	border-left: 6rpx solid #667eea;
}

.tip-item {
	display: flex;
	align-items: center;
	margin-bottom: 24rpx;

	&:last-child {
		margin-bottom: 0;
	}
}

.tip-icon {
	font-size: 32rpx;
	margin-right: 16rpx;
	opacity: 0.8;
}

.tip-text {
	font-size: 26rpx;
	color: #4a5568;
	line-height: 1.4;
}

// 动画效果
@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(20rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.form-card {
	animation: fadeIn 0.5s ease;
}

.tips-section {
	animation: fadeIn 0.5s ease 0.2s both;
}
</style>
