<template>
	<view class="forum-container">
		<image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
		<view class="page-bg-mask"></view>
		<view class="page-content">

		<view v-if="loading && !rows.length && !announceRows.length" class="forum-skeleton">
			<view class="sk-announce shimmer"></view>
			<view class="sk-publish shimmer"></view>
			<view class="sk-item shimmer" v-for="i in 3" :key="i"></view>
		</view>

		<template v-else>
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
			v-if="announceRows.length"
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
		<view v-else class="announce-placeholder">暂无公告</view>

		<!-- 发布按钮 -->
		<view class="publish-bar">
			<view class="publish-btn" @tap="goToPublish">
				<text class="publish-icon">✏️</text>
				<text class="publish-text">发布帖子</text>
			</view>
		</view>

		<!-- 帖子列表 -->
		<scroll-view class="forum-list" scroll-y="true">
			<view v-if="!rows.length" class="forum-empty">暂无帖子，快来发布第一条</view>
			<view class="forum-item" v-for="item in rows" :key="item.id" @tap="forumInfo(item)">
				<view class="item-header">
					<view class="item-title">{{ item.title }}</view>
					<view class="item-time">{{ formatTime(item.datetime) }}</view>
				</view>
				<view class="item-content">{{ item.content }}</view>
				<view class="item-footer">
					<view class="item-author">👤 {{ item.username || ('用户 ' + item.uid) }}</view>
					<view class="item-arrow">›</view>
				</view>
			</view>
		</scroll-view>

		<!-- 公告弹窗：点击空白处关闭 -->
		<view
			v-if="showAnnounceModal && currentAnnounce"
			class="announce-modal-mask"
			@tap="closeAnnounce"
		>
			<view class="announce-popup" @tap.stop>
				<view class="sheet-handle"></view>
				<view class="sheet-header">
					<text class="sheet-title">公告详情</text>
					<view class="sheet-close" @tap="closeAnnounce">✕</view>
				</view>
				<scroll-view class="sheet-body" scroll-y="true">
					<view v-if="isNewAnnounce(currentAnnounce)" class="new-tip">最新公告</view>
					<view class="announce-title">{{ currentAnnounce.title }}</view>
					<view class="announce-text">{{ currentAnnounce.content }}</view>
				</scroll-view>
			</view>
		</view>
		</template>
		</view>
	</view>
</template>

<script>
import { get } from '@/utils/request'

export default {
	data() {
		return {
			rows: [],
			announceRows: [],
			currentAnnounce: null,
			showAnnounceModal: false,
			loading: true,
			navLock: false
		}
	},

	onLoad() {
		this.loadCache()
		this.fetchData()
	},
	
	onShow() {
		this.loadCache()
		this.fetchData()
	},

	methods: {
		loadCache() {
			try {
				const cachedForum = uni.getStorageSync('forumRowsCache')
				const cachedAnnounce = uni.getStorageSync('announceRowsCache')
				if (Array.isArray(cachedForum) && cachedForum.length) {
					this.rows = cachedForum
				}
				if (Array.isArray(cachedAnnounce) && cachedAnnounce.length) {
					this.announceRows = cachedAnnounce
				}
			} catch (e) {}
		},

		async fetchData() {
			this.loading = true
			try {
				const forumRes = await get('/forum/getArticle')
				this.rows = forumRes.rows || []
				uni.setStorageSync('forumRowsCache', this.rows)

				const announceRes = await get('/admin/getAnnounce')
				this.announceRows = announceRes.rows || []
				uni.setStorageSync('announceRowsCache', this.announceRows)

				if (this.announceRows.length > 0) {
					const latest = this.announceRows[0]
					const lastId = uni.getStorageSync('lastAnnounceId')

					if (String(latest.id) !== lastId) {
						this.openAnnounce(latest)
					}
				}
			} catch (error) {
				console.error('获取数据失败:', error)
				if (!this.rows.length && !this.announceRows.length) {
					uni.showToast({
						title: '加载失败',
						icon: 'none'
					})
				}
			} finally {
				this.loading = false
			}
		},

		isNewAnnounce(item) {
			if (!item || !item.datetime) return false
			const now = Date.now()
			const oneDay = 24 * 60 * 60 * 1000
			return now - item.datetime < oneDay
		},

		openAnnounce(item) {
			this.currentAnnounce = item
			this.showAnnounceModal = true
		},

		closeAnnounce() {
			this.showAnnounceModal = false
			if (this.currentAnnounce) {
				uni.setStorageSync('lastAnnounceId', String(this.currentAnnounce.id))
			}
		},

		forumInfo(item) {
			if (this.navLock) return
			this.navLock = true
			uni.setStorageSync('forum', JSON.stringify(item))
			uni.navigateTo({
				url: '/pages/forumInfo/index'
				,
				complete: () => {
					setTimeout(() => {
						this.navLock = false
					}, 400)
				}
			})
		},

		goToPublish() {
			if (this.navLock) return
			this.navLock = true
			uni.navigateTo({
				url: '/pages/publicForum/index'
				,
				complete: () => {
					setTimeout(() => {
						this.navLock = false
					}, 400)
				}
			})
		},

		formatTime(timestamp) {
			if (!timestamp) return ''
			const date = new Date(timestamp)
			const now = new Date()
			const diff = now.getTime() - date.getTime()

			if (diff < 60000) return '刚刚'
			if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
			if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
			if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'

			return (
				date.getMonth() +
				1 +
				'-' +
				date.getDate() +
				' ' +
				date.getHours() +
				':' +
				date.getMinutes()
			)
		}
	}
}
</script>
<style lang="scss" scoped>
.forum-container {
	min-height: 100vh;
	position: relative;
	padding: 0 32rpx;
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
	background: linear-gradient(180deg, rgba(242, 247, 255, 0.54), rgba(236, 244, 255, 0.62));
	z-index: 1;
	pointer-events: none;
}

.forum-skeleton {
	padding: 20rpx 0;
}

.sk-announce,
.sk-publish,
.sk-item {
	border-radius: 18rpx;
	margin-bottom: 20rpx;
	background: #eef1f5;
}

.sk-announce {
	height: 160rpx;
}

.sk-publish {
	height: 80rpx;
	border-radius: 40rpx;
}

.sk-item {
	height: 220rpx;
}

.shimmer {
	background: linear-gradient(90deg, #eef1f5 25%, #f6f8fb 37%, #eef1f5 63%);
	background-size: 400% 100%;
	animation: shimmer 1.4s ease infinite;
}

@keyframes shimmer {
	0% {
		background-position: 100% 0;
	}
	100% {
		background-position: 0 0;
	}
}

.announce-placeholder {
	height: 120rpx;
	margin: 20rpx 0;
	border-radius: 16rpx;
	background: #eef3ff;
	color: #5f6b7a;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
}

.forum-empty {
	margin-top: 30rpx;
	text-align: center;
	color: #8e8e93;
	font-size: 26rpx;
}

/* 公告轮播样式 */
.announce-swiper {
	height: 160rpx;
	margin: 20rpx 0;
	border-radius: 16rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 28rpx rgba(43, 125, 233, 0.14);

	swiper-item {
		display: flex;
		align-items: center;
	}
}

.announce-card {
	height: 100%;
	width: 100%;
	padding: 24rpx 32rpx;
	background: linear-gradient(135deg, #2b7de9 0%, #52b4ff 100%);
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
	padding: 0;
	margin-bottom: 24rpx;
}

.publish-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #2b7de9 0%, #4d9cf0 100%);
	height: 80rpx;
	border-radius: 40rpx;
	box-shadow: 0 4rpx 16rpx rgba(43, 125, 233, 0.28);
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
	padding: 0;
}

.forum-item {
	background: #fff;
	border-radius: 20rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 4rpx 20rpx rgba(24, 71, 118, 0.08);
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
	border-left: 6rpx solid #2b7de9;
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
.announce-modal-mask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.45);
	z-index: 999;
	display: flex;
	align-items: flex-end;
}

.announce-popup {
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  width: 100%;
  height: 70vh;
  display: flex;
  flex-direction: column;
  padding: 24rpx;
}

.sheet-handle {
  width: 80rpx;
  height: 8rpx;
  background: #e5e5ea;
  border-radius: 4rpx;
  align-self: center;
  margin-bottom: 16rpx;
}
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}
.sheet-title {
  font-size: 32rpx;
  font-weight: 600;
}
.sheet-close {
  width: 48rpx;
  height: 48rpx;
  border-radius: 24rpx;
  background: #f2f2f7;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sheet-body {
  flex: 1;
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
	background: linear-gradient(135deg, rgba(43, 125, 233, 0.1) 0%, rgba(82, 180, 255, 0.1) 100%);
	color: #2b7de9;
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
