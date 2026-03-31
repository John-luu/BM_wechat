<template>
  <view class="account-container">
    <image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
    <view class="page-bg-mask"></view>
    <view class="page-content">

    <view class="panel">
      <view class="panel-title">账户设置</view>

      <view class="setting-item" @tap="openPasswordDialog">
        <view class="setting-left">
          <text class="setting-icon">🔒</text>
          <text class="setting-title">修改密码</text>
        </view>
        <text class="setting-arrow">›</text>
      </view>

      <view class="divider"></view>

      <view class="setting-item danger" @tap="logout">
        <view class="setting-left">
          <text class="setting-icon">↩</text>
          <text class="setting-title">退出登录</text>
        </view>
        <text class="setting-arrow">›</text>
      </view>
    </view>

    <view class="pwd-mask" v-if="showPasswordDialog" @tap="closePasswordDialog">
      <view class="pwd-dialog" @tap.stop>
        <view class="pwd-header">
          <text class="pwd-title">修改密码</text>
          <text class="pwd-close" @tap="closePasswordDialog">×</text>
        </view>

        <view class="pwd-form-item">
          <view class="pwd-label">原密码</view>
          <input class="pwd-input" v-model="oldPassword" password placeholder="请输入原密码" placeholder-class="placeholder" />
        </view>

        <view class="pwd-form-item">
          <view class="pwd-label">新密码</view>
          <input class="pwd-input" v-model="newPassword" password placeholder="请输入新密码" placeholder-class="placeholder" />
        </view>

        <view class="pwd-form-item">
          <view class="pwd-label">确认新密码</view>
          <input class="pwd-input" v-model="confirmPassword" password placeholder="请再次输入新密码" placeholder-class="placeholder" />
        </view>

        <view class="pwd-actions">
          <view class="pwd-btn cancel" @tap="closePasswordDialog">取消</view>
          <view class="pwd-btn confirm" @tap="changePassword">确认修改</view>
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
      showPasswordDialog: false,
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  },
  methods: {
    getUser() {
      try {
        return uni.getStorageSync('userInfo') || {}
      } catch (e) {
        return {}
      }
    },
    resetPasswordForm() {
      this.oldPassword = ''
      this.newPassword = ''
      this.confirmPassword = ''
    },
    openPasswordDialog() {
      this.showPasswordDialog = true
    },
    closePasswordDialog() {
      this.showPasswordDialog = false
      this.resetPasswordForm()
    },
    changePassword() {
      if (!this.user || !this.user.uid) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        return
      }
      if (!this.oldPassword.trim() || !this.newPassword.trim() || !this.confirmPassword.trim()) {
        uni.showToast({ title: '请完整填写', icon: 'none' })
        return
      }
      if (this.newPassword !== this.confirmPassword) {
        uni.showToast({ title: '两次新密码不一致', icon: 'none' })
        return
      }

      uni.showLoading({ title: '提交中...', mask: true })
      post('/public/changePassword', {
        number: this.user.number,
        oldPassword: this.oldPassword,
        newPassword: this.newPassword
      })
        .then((res) => {
          uni.hideLoading()
          if (res.code === 200) {
            uni.showToast({ title: '修改成功', icon: 'success' })
            this.closePasswordDialog()
          } else {
            uni.showToast({ title: res.msg || res.message || '修改失败', icon: 'none' })
          }
        })
        .catch(() => {
          uni.hideLoading()
          uni.showToast({ title: '修改失败，请重试', icon: 'none' })
        })
    },
    logout() {
      uni.showModal({
        title: '退出登录',
        content: '确定要退出当前账号吗？',
        success: (res) => {
          if (!res.confirm) return
          try {
            uni.removeStorageSync('userInfo')
          } catch (e) {}
          uni.showToast({ title: '已退出登录', icon: 'none' })
          setTimeout(() => {
            uni.reLaunch({ url: '/pages/login/index' })
          }, 300)
        }
      })
    }
  },
  onShow() {
    this.user = this.getUser()
  }
}
</script>

<style lang="scss" scoped>
.account-container {
  min-height: 100vh;
  position: relative;
  padding: 24rpx;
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
  background: linear-gradient(180deg, rgba(242, 247, 255, 0.54), rgba(233, 243, 255, 0.62));
  z-index: 1;
	pointer-events: none;
}

.panel {
  background: #fff;
  border-radius: 24rpx;
  padding: 20rpx 26rpx;
  box-shadow: 0 8rpx 30rpx rgba(15, 23, 42, 0.08);
}

.panel-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1e293b;
  margin: 10rpx 0 20rpx;
}

.setting-item {
  height: 102rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.setting-left {
  display: flex;
  align-items: center;
}

.setting-icon {
  font-size: 32rpx;
  margin-right: 14rpx;
}

.setting-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #334155;
}

.setting-arrow {
  font-size: 42rpx;
  line-height: 1;
  color: #94a3b8;
}

.divider {
  height: 1rpx;
  background: #e2e8f0;
}

.danger .setting-title {
  color: #b91c1c;
}

.pwd-mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  box-sizing: border-box;
}

.pwd-dialog {
  width: 100%;
  max-width: 680rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.2);
}

.pwd-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.pwd-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #2d3748;
}

.pwd-close {
  font-size: 42rpx;
  line-height: 1;
  color: #a0aec0;
  padding: 0 8rpx;
}

.pwd-form-item {
  margin-bottom: 18rpx;
}

.pwd-label {
  font-size: 24rpx;
  color: #718096;
  margin-bottom: 8rpx;
}

.pwd-input {
  height: 76rpx;
  line-height: 76rpx;
  padding: 0 20rpx;
  border-radius: 14rpx;
  background: #f7fafc;
  border: 1rpx solid #e2e8f0;
  font-size: 28rpx;
  color: #2d3748;
  box-sizing: border-box;
}

.placeholder {
  color: #a0aec0;
}

.pwd-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 12rpx;
}

.pwd-btn {
  flex: 1;
  height: 78rpx;
  line-height: 78rpx;
  text-align: center;
  border-radius: 39rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.pwd-btn.cancel {
  background: #edf2f7;
  color: #4a5568;
}

.pwd-btn.confirm {
  background: linear-gradient(135deg, #2b7de9 0%, #4ca0f1 100%);
  color: #fff;
}
</style>
