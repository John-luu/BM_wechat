<template>
	<view class="page">
		<image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
		<view class="page-bg-mask"></view>
		<view class="page-content">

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
	</view>
</template>

<script>
import { post } from '@/utils/request'
export default {
  data() {
    return {
      item: null,
      commentRows: [],
      contentStr: ''
    }
  },
  methods: {
    update() {
      if (!this.item) return
      post('/forum/getComment', { aid: this.item.id }).then((res) => {
        this.commentRows = res.rows || []
      })
    },
    submit() {
      if (!this.contentStr.trim()) {
        uni.showToast({ title: '请输入内容', icon: 'none' })
        return
      }
      const userInfo = uni.getStorageSync('userInfo') || {}
      post('/forum/insertComment', {
        aid: this.item.id,
        uid: userInfo.uid,
        content: this.contentStr
      }).then(() => {
        uni.showToast({ title: '发布成功', icon: 'success' })
        this.contentStr = ''
        this.update()
      })
    },
    formatTime(time) {
      const diff = Date.now() - new Date(time).getTime()
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
      const d = new Date(time)
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const dd = String(d.getDate()).padStart(2, '0')
      const hh = String(d.getHours()).padStart(2, '0')
      const mi = String(d.getMinutes()).padStart(2, '0')
      return `${mm}-${dd} ${hh}:${mi}`
    }
  },
  onLoad() {
    try {
      const raw = uni.getStorageSync('forum')
      this.item = raw ? JSON.parse(raw) : null
    } catch (e) {
      this.item = null
    }
    this.update()
  }
}
</script>

<style scoped lang="scss">
.page {
	position: relative;
	min-height: 100vh;
	padding-bottom: 120rpx;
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
	box-shadow: 0 6rpx 20rpx rgba(24, 71, 118, 0.08);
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
	color: #2b7de9;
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
	background: linear-gradient(135deg, #2b7de9 0%, #4ca0f1 100%);
	color: #fff;
	border-radius: 36rpx;
	font-size: 26rpx;
}
</style>
