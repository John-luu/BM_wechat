<template>
	<view class="forum-container">
		<!-- 公告轮播区 -->
		<swiper
			class="announce-swiper"
			vertical
			autoplay
			circular
			interval="4000"
			duration="800"
			indicator-dots="false"
			indicator-color="rgba(255,255,255,0.5)"
			indicator-active-color="#fff"
		>
			<swiper-item v-for="item in announceRows" :key="item.id" @tap="openAnnounce(item)">
				<view class="announce-card">
					<!-- NEW 角标 -->
					<view v-if="isNewAnnounce(item)" class="new-badge">NEW</view>

					<view class="an-title">{{ item.title }}</view>
					<view class="an-content">{{ item.content }}</view>
				</view>
			</swiper-item>
		</swiper>

		<!-- 发布按钮 -->
		<view class="publish-bar">
			<view class="publish-btn" @tap="goToPublish">
				<text class="publish-icon">✏️</text>
				<text class="publish-text">发布帖子</text>
			</view>
		</view>

		<!-- 帖子列表 -->
		<scroll-view class="forum-list" scroll-y="true">
			<view class="forum-item" v-for="item in rows" :key="item.id" @tap="forumInfo(item)">
				<view class="item-header">
					<view class="item-title">{{ item.title }}</view>
					<view class="item-time">{{ formatTime(item.datetime) }}</view>
				</view>
				<view class="item-content">{{ item.content }}</view>
				<view class="item-footer">
					<view class="item-author">👤 用户 {{ item.userId || '匿名' }}</view>
					<view class="item-arrow">›</view>
				</view>
			</view>
		</scroll-view>

		<!-- 公告弹窗 -->
		<uni-popup ref="announcePopup" type="bottom" :mask-click="true">
			<view class="announce-popup" v-if="currentAnnounce">
				<view class="popup-header">
					<text class="popup-title">📢 公告详情</text>
					<view class="close-btn" @tap="closeAnnounce">✕</view>
				</view>

				<view v-if="isNewAnnounce(currentAnnounce)" class="new-tip">🔔 最新公告</view>

				<view class="popup-content">
					<view class="announce-title">{{ currentAnnounce.title }}</view>
					<view class="announce-text">{{ currentAnnounce.content }}</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { get } from '@/utils/request';
import { nextTick } from 'vue';
// 响应式数据
const rows = ref([]);
const announceRows = ref([]);
const currentAnnounce = ref(null);
const announcePopup = ref(null);

// 获取数据
const fetchData = async () => {
	try {
		// 获取论坛帖子
		// 使用封装的请求方法
		const forumRes = await get('/forum/getArticle');

		rows.value = forumRes.rows || [];

		// 获取公告
		const announceRes = await get('/admin/getAnnounce');
		announceRows.value = announceRes.rows || [];

		// 自动弹出最新公告
		if (announceRows.value.length > 0) {
			const latest = announceRows.value[0];
			const lastId = uni.getStorageSync('lastAnnounceId');

			if (String(latest.id) !== lastId) {
				currentAnnounce.value = latest;
				nextTick(() => {
					if (announcePopup.value) {
						announcePopup.value.open();
					}
				});
			}
		}
	} catch (error) {
		console.error('获取数据失败:', error);
		uni.showToast({
			title: '加载失败',
			icon: 'none'
		});
	}
};

// 判断是否为新公告（24小时内）
const isNewAnnounce = (item) => {
	if (!item || !item.datetime) return false;
	const now = Date.now();
	const oneDay = 24 * 60 * 60 * 1000;
	return now - item.datetime < oneDay;
};

// 打开公告弹窗
const openAnnounce = (item) => {
	currentAnnounce.value = item;
	announcePopup.value.open();
};

// 关闭公告弹窗
const closeAnnounce = () => {
	announcePopup.value.close();
	if (currentAnnounce.value) {
		uni.setStorageSync('lastAnnounceId', String(currentAnnounce.value.id));
	}
};

// 跳转到帖子详情
const forumInfo = (item) => {
	uni.setStorageSync('forum', JSON.stringify(item));
	uni.navigateTo({
		url: '/pages/forumInfo/index'
	});
};

// 跳转到发布页面
const goToPublish = () => {
	uni.navigateTo({
		url: '/pages/publicForum/index'
	});
};

// 格式化时间
const formatTime = (timestamp) => {
	if (!timestamp) return '';
	const date = new Date(timestamp);
	const now = new Date();
	const diff = now.getTime() - date.getTime();

	if (diff < 60000) return '刚刚';
	if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
	if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
	if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;

	return `${date.getMonth() + 1}-${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
};

// 生命周期
onLoad(() => {
	fetchData();
});
</script>

<style lang="scss" scoped>
.forum-container {
	min-height: 100vh;
	background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}

/* 公告轮播样式 */
.announce-swiper {
	height: 160rpx;
	margin: 20rpx 24rpx;
	border-radius: 16rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 32rpx rgba(0, 122, 255, 0.15);

	swiper-item {
		display: flex;
		align-items: center;
	}
}

.announce-card {
	height: 100%;
	width: 100%;
	padding: 24rpx 32rpx;
	background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
	position: relative;
	border-radius: 16rpx;
}

.new-badge {
	position: absolute;
	top: 16rpx;
	right: 20rpx;
	background: linear-gradient(135deg, #ff3b30 0%, #ff9500 100%);
	color: #fff;
	font-size: 20rpx;
	padding: 4rpx 12rpx;
	border-radius: 12rpx;
	font-weight: 600;
	z-index: 2;
}

.an-title {
	font-size: 28rpx;
	font-weight: 600;
	color: #fff;
	margin-bottom: 8rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.an-content {
	font-size: 24rpx;
	line-height: 1.4;
	color: rgba(255, 255, 255, 0.9);
	overflow: hidden;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
}

/* 发布按钮样式 */
.publish-bar {
	padding: 0 24rpx;
	margin-bottom: 24rpx;
}

.publish-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #34c759 0%, #4cd964 100%);
	height: 80rpx;
	border-radius: 40rpx;
	box-shadow: 0 4rpx 16rpx rgba(52, 199, 89, 0.3);
	transition: all 0.2s ease;

	&:active {
		transform: scale(0.98);
		opacity: 0.9;
	}
}

.publish-icon {
	font-size: 32rpx;
	margin-right: 8rpx;
}

.publish-text {
	font-size: 28rpx;
	font-weight: 500;
	color: #fff;
}

/* 帖子列表样式 */
.forum-list {
	height: calc(100vh - 320rpx);
	padding: 0 24rpx;
}

.forum-item {
	background: #fff;
	border-radius: 20rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.05);
	transition: all 0.2s ease;

	&:active {
		transform: translateY(-2rpx);
		box-shadow: 0 6rpx 32rpx rgba(0, 0, 0, 0.1);
	}
}

.item-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
}

.item-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #1d1d1f;
	flex: 1;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	padding-left: 12rpx;
	border-left: 6rpx solid #007aff;
}

.item-time {
	font-size: 22rpx;
	color: #8e8e93;
	margin-left: 16rpx;
}

.item-content {
	font-size: 26rpx;
	color: #3c3c43;
	line-height: 1.5;
	margin-bottom: 24rpx;
	overflow: hidden;
	display: -webkit-box;
	-webkit-line-clamp: 3;
	-webkit-box-orient: vertical;
}

.item-footer {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding-top: 20rpx;
	border-top: 1rpx solid #f2f2f7;
}

.item-author {
	font-size: 24rpx;
	color: #8e8e93;
}

.item-arrow {
	font-size: 32rpx;
	color: #c7c7cc;
}

/* 公告弹窗样式 */
.announce-popup {
	background: #fff;
	border-radius: 32rpx 32rpx 0 0;
	padding: 40rpx;
	min-height: 60vh;
}

.popup-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 32rpx;
}

.popup-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #1d1d1f;
}

.close-btn {
	width: 60rpx;
	height: 60rpx;
	border-radius: 50%;
	background: #f2f2f7;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	color: #8e8e93;

	&:active {
		background: #e5e5ea;
	}
}

.new-tip {
	background: linear-gradient(135deg, rgba(0, 122, 255, 0.1) 0%, rgba(90, 200, 250, 0.1) 100%);
	color: #007aff;
	padding: 16rpx 24rpx;
	border-radius: 16rpx;
	font-size: 24rpx;
	margin-bottom: 32rpx;
	text-align: center;
	font-weight: 500;
}

.announce-title {
	font-size: 36rpx;
	font-weight: 700;
	color: #1d1d1f;
	margin-bottom: 24rpx;
	line-height: 1.3;
}

.announce-text {
	font-size: 28rpx;
	line-height: 1.6;
	color: #3c3c43;
	white-space: pre-wrap;
}
</style>
