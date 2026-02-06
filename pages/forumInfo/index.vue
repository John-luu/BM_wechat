<template>
	<view class="page">
		<!-- 帖子内容 -->
		<view class="card post-card" v-if="item">
			<view class="post-title">{{ item.title }}</view>
			<view class="post-content">{{ item.content }}</view>
		</view>

		<!-- 评论标题 -->
		<view class="comment-title">评论</view>

		<!-- 评论列表 -->
		<scroll-view class="comment-list" scroll-y>
			<view class="comment-card" v-for="c in commentRows" :key="c.id">
				<view class="comment-header">
					<text class="username">{{ c.username || '匿名用户' }}</text>
					<text class="time">{{ formatTime(c.datetime) }}</text>
				</view>
				<view class="comment-content">{{ c.content }}</view>
			</view>

			<view v-if="!commentRows.length" class="empty">暂无评论，快来抢沙发～</view>
		</scroll-view>

		<!-- 底部回复栏 -->
		<view class="reply-bar">
			<input class="reply-input" v-model="contentStr" placeholder="写下你的回复…" confirm-type="send" @confirm="submit" />
			<view class="send-btn" @tap="submit">发送</view>
		</view>
	</view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app';
import { ref } from 'vue';
import { post } from '@/utils/request';

const item = ref(null);
const commentRows = ref([]);
const contentStr = ref('');

// 加载评论
const update = async () => {
	if (!item.value) return;
	const res = await post('/forum/getComment', {
		aid: item.value.id
	});
	commentRows.value = res.rows || [];
};

// 提交评论
const submit = async () => {
	if (!contentStr.value.trim()) {
		uni.showToast({ title: '请输入内容', icon: 'none' });
		return;
	}

	await post('/forum/insertComment', {
		aid: item.value.id,
		uid: uni.getStorageSync('user')?.uid,
		content: contentStr.value
	});

	uni.showToast({ title: '发布成功', icon: 'success' });
	contentStr.value = '';
	update();
};

// 时间格式化
const formatTime = (time) => {
	const diff = Date.now() - new Date(time).getTime();
	if (diff < 60000) return '刚刚';
	if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
	if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
	return new Date(time).toLocaleDateString();
};

// 页面加载
onLoad(() => {
	item.value = JSON.parse(uni.getStorageSync('forum'));
	update();
});
</script>

<style scoped lang="scss">
.page {
	background: #f5f6f7;
	min-height: 100vh;
	padding-bottom: 120rpx;
}

/* 顶部导航 */
.navbar {
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #ffffff;
	font-weight: 600;
	box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.nav-title {
	font-size: 32rpx;
}

/* 卡片通用 */
.card {
	background: #fff;
	border-radius: 24rpx;
	padding: 32rpx;
	margin: 24rpx;
}

/* 帖子 */
.post-title {
	font-size: 34rpx;
	font-weight: 700;
	margin-bottom: 20rpx;
	color: #1d1d1f;
}

.post-content {
	font-size: 28rpx;
	line-height: 1.6;
	color: #333;
}

/* 评论 */
.comment-title {
	margin: 32rpx 24rpx 12rpx;
	font-size: 28rpx;
	font-weight: 600;
	color: #666;
}

.comment-list {
	height: calc(100vh - 420rpx);
}

.comment-card {
	background: #fff;
	margin: 0 24rpx 20rpx;
	padding: 28rpx;
	border-radius: 20rpx;
}

.comment-header {
	display: flex;
	justify-content: space-between;
	margin-bottom: 12rpx;
}

.username {
	font-size: 26rpx;
	color: #007aff;
}

.time {
	font-size: 22rpx;
	color: #999;
}

.comment-content {
	font-size: 26rpx;
	color: #333;
	line-height: 1.5;
}

.empty {
	text-align: center;
	color: #aaa;
	margin-top: 80rpx;
}

/* 回复栏 */
.reply-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	display: flex;
	align-items: center;
	padding: 16rpx 24rpx;
	background: #fff;
	border-top: 1rpx solid #eee;
}

.reply-input {
	flex: 1;
	height: 72rpx;
	background: #f2f3f5;
	border-radius: 36rpx;
	padding: 0 28rpx;
	font-size: 26rpx;
}

.send-btn {
	margin-left: 16rpx;
	padding: 0 32rpx;
	height: 72rpx;
	line-height: 72rpx;
	background: #007aff;
	color: #fff;
	border-radius: 36rpx;
	font-size: 26rpx;
}
</style>
