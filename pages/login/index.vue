<template>
  <view class="login-container">
    <image class="login-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
    <view class="login-mask"></view>

    <view class="login-hero">
      <image class="hero-logo" src="/static/hs-logo.png" mode="aspectFill" />
      <view class="hero-title">韩师图书馆座位预约</view>
    </view>

    <view class="login-card">
      <view class="title">账号登录</view>
      <view class="input-group">
        <view class="label">学号</view>
        <input class="input" v-model="number" placeholder="请输入学号" placeholder-class="placeholder" />
      </view>
      <view class="input-group">
        <view class="label">密码</view>
        <input class="input" v-model="password" password placeholder="请输入密码" placeholder-class="placeholder" />
      </view>
      <view class="action">
        <button class="login-btn" @tap="submit" :disabled="loading">登录</button>
      </view>
    </view>
  </view>
</template>

<script>
import { post } from '@/utils/request'
export default {
  data() {
    return {
      number: '',
      password: '',
      loading: false
    }
  },
  methods: {
    submit() {
      if (!this.number.trim() || !this.password.trim()) {
        uni.showToast({ title: '请输入学号和密码', icon: 'none' })
        return
      }
      this.loading = true
      uni.showLoading({ title: '登录中...', mask: true })
      post('/public/login', {
        number: this.number.trim(),
        password: this.password.trim()
      })
        .then((res) => {
          uni.hideLoading()
          this.loading = false
          if (res && res.code === 200 && res.user) {
            uni.setStorageSync('userInfo', res.user)
            uni.showToast({ title: '登录成功', icon: 'success' })
            setTimeout(() => {
              if (getCurrentPages().length > 1) {
                uni.navigateBack({ delta: 1 })
              } else {
                uni.switchTab({ url: '/pages/forum/index' })
              }
            }, 500)
          } else {
            uni.showToast({ title: res.msg || res.message || '账号或密码错误', icon: 'none' })
          }
        })
        .catch(() => {
          uni.hideLoading()
          this.loading = false
          uni.showToast({ title: '登录失败，请重试', icon: 'none' })
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 28rpx;
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.login-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(17, 53, 84, 0.48), rgba(28, 98, 156, 0.3));
  z-index: 1;
}

.login-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 26rpx;
  color: #eaf5ff;
  text-shadow: 0 4rpx 16rpx rgba(4, 30, 54, 0.42);
  position: relative;
  z-index: 2;
}

.hero-logo {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(255, 255, 255, 0.6);
  margin-bottom: 12rpx;
}

.hero-title {
  font-size: 34rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.hero-subtitle {
  margin-top: 8rpx;
  font-size: 24rpx;
  opacity: 0.92;
}

.hero-tip {
  margin-top: 10rpx;
  font-size: 22rpx;
  opacity: 0.88;
}

.login-card {
  width: 680rpx;
  background: rgba(247, 252, 255, 0.82);
  border-radius: 24rpx;
  padding: 38rpx;
  border: 1rpx solid rgba(213, 228, 243, 0.68);
  backdrop-filter: blur(8rpx);
  box-shadow: 0 10rpx 28rpx rgba(16, 52, 84, 0.2);
  position: relative;
  z-index: 2;
}
.title {
  font-size: 36rpx;
  font-weight: 700;
  margin-bottom: 32rpx;
  text-align: center;
  color: #17395a;
}
.input-group {
  margin-bottom: 32rpx;
}
.label {
  font-size: 26rpx;
  color: #4a5568;
  margin-bottom: 12rpx;
}
.input {
  height: 80rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.8);
  border: 2rpx solid #e2e8f0;
  padding: 0 24rpx;
  font-size: 28rpx;
}
.placeholder {
  color: #a0aec0;
}
.action {
  margin-top: 12rpx;
}
.login-btn {
  height: 88rpx;
  border-radius: 44rpx;
  background: linear-gradient(135deg, #2b7de9 0%, #4ca0f1 100%);
  color: #fff;
  font-size: 30rpx;
}

@media (max-width: 750rpx) {
  .login-hero {
    margin-bottom: 20rpx;
  }

  .hero-title {
    font-size: 30rpx;
  }

  .hero-subtitle,
  .hero-tip {
    font-size: 22rpx;
  }
}
</style>
