<template>
	<view class="reservation-container">
    <image class="page-bg" src="/static/hs-campus.jpg" mode="aspectFill" />
    <view class="page-bg-mask"></view>
  <view class="page-content">

    <view v-if="loading && !areaRows" class="reservation-skeleton">
      <view class="sk-nav shimmer"></view>
      <view class="sk-card shimmer"></view>
      <view class="sk-card tall shimmer"></view>
    </view>

    <template v-else>
		<!-- 自定义导航栏 -->
		<view class="custom-navbar">
			<view class="nav-title">预约座位</view>
			<view class="nav-right">
        <view class="quota-display" v-if="remainingFutureQuota !== null">
          <text class="quota-icon">📌</text>
          <text class="quota-text">可约{{ remainingFutureQuota }}条</text>
        </view>
			</view>
		</view>

		<!-- 区域选择部分 -->
		<view class="area-section">
			<ToggleArea v-if="areaRows" ref="toggleArea" :area-rows="areaRows" @change-area="getSeatRows" />
			
		</view>

		<!-- 已移除内嵌座位区域，使用整页座位选择 -->

		<!-- 当前选择信息 -->
		<view class="selection-card">
			<view class="info-row">
				<text class="info-label">已选座位</text>
				<text class="info-value" :class="{ placeholder: seatName === '请选择座位' }">
					{{ seatName }}
				</text>
			</view>

			<!-- 时间选择器 -->
			<view class="time-selector">
				<view class="selector-header">
					<text class="header-text">选择预约时间</text>
					<text class="header-tip">时间间隔为30分钟</text>
				</view>
        <view style="margin-bottom:24rpx;">
          <view
            class="reservation-btn"
            :class="{ disabled: !canChooseSeat }"
            @tap="openSeatMap"
          >
            <text class="btn-icon">🪑</text>
            <text class="btn-text">选择座位</text>
          </view>
        </view>

				<!-- 日期选择 -->
				<view class="date-section">
					<scroll-view class="date-scroll" scroll-x="true" :show-scrollbar="false">
						<view v-for="(date, index) in dateOptions" :key="index" class="date-item" :class="{ selected: selectedDateIndex === index }" @tap="selectDate(index)">
							<text class="date-week">{{ date.week }}</text>
							<text class="date-day">{{ date.day }}</text>
							<text class="date-month">{{ date.month }}月</text>
						</view>
					</scroll-view>
				</view>

				<!-- 时间选择 -->
				<view class="time-section">
					<scroll-view class="time-scroll" scroll-y="true">
						<view
							v-for="(time, index) in timeSlots"
							:key="index"
							class="time-item"
							:class="{
								// 选中的时间段高亮：从起点到终点
								selected:
									(selectedStartIndex !== -1 &&
										selectedEndIndex !== -1 &&
										index >= selectedStartIndex &&
										index <= selectedEndIndex) ||
									index === selectedStartIndex ||
									index === selectedEndIndex,
								// 禁用不可用时间
								disabled: !isTimeAvailable(time.value)
							}"
							@tap="selectTime(index)"
						>
							<text class="time-text">{{ time.label }}</text>
							<text v-if="!isTimeAvailable(time.value)" class="time-status">不可用</text>
						</view>
					</scroll-view>
				</view>

				<!-- 已选时间显示 -->
				<view class="selected-time" v-if="selectedStartTime && selectedEndTime">
					<text class="selected-label">预约时段：</text>
					<text class="selected-value">{{ formatTime(selectedStartTime) }} - {{ formatTime(selectedEndTime) }}</text>
				</view>
			</view>
		</view>

		<!-- 预约按钮 -->
		<view class="action-bar">
			<view class="reservation-btn" :class="{ disabled: !canReserve }" @tap="submit">
				<text class="btn-icon">📅</text>
				<text class="btn-text">立即预约</text>
			</view>
		</view>
    </template>
    </view>
	</view>
</template>

<script>
import { post, get } from '@/utils/request'
import Area from '@/components/area.vue'
import HeadTip from '@/components/headTip.vue'
import ToggleArea from '@/components/toggleArea.vue'
export default {
  components: { Area, HeadTip, ToggleArea },
  data() {
    return {
      areaRows: null,
      seatRows: null,
      seatCurIndex: 0,
      seatCurSid: null,
      seatName: '请选择座位',
      remainingFutureQuota: null,
      selectedDateIndex: 0,
      selectedTimeIndex: -1, // 保留，不再作为选中态使用，仅向后兼容
      selectedStartTime: null,
      selectedEndTime: null,
      selectedArea: null,
      // 新增：支持选择时间段（起止下标）
      selectedStartIndex: -1,
      selectedEndIndex: -1,
      loading: true,
      navLock: false
    }
  },
  computed: {
    dateOptions() {
      const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const options = []
      for (let i = 0; i < 7; i++) {
        const date = new Date()
        date.setDate(date.getDate() + i)
        options.push({
          date,
          week: days[date.getDay()],
          day: date.getDate(),
          month: date.getMonth() + 1,
          fullDate: date.toISOString().split('T')[0]
        })
      }
      return options
    },
    timeSlots() {
      const slots = []
      const startHour = 8
      const endHour = 22
      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute of [0, 30]) {
          const timeValue = hour * 60 + minute
          const hourStr = hour.toString().padStart(2, '0')
          const minuteStr = minute === 0 ? '00' : '30'
          slots.push({
            label: `${hourStr}:${minuteStr}`,
            value: timeValue
          })
        }
      }
      return slots
    },
    canReserve() {
      return (
        this.seatName !== '请选择座位' &&
        this.selectedStartTime !== null &&
        this.selectedEndTime !== null &&
        this.selectedEndTime > this.selectedStartTime
      )
    },
    // 是否可以进入选座页：需要先选好时间段
    canChooseSeat() {
      return (
        this.selectedStartTime !== null &&
        this.selectedEndTime !== null &&
        this.selectedEndTime > this.selectedStartTime
      )
    }
  },
  methods: {
    loadCache() {
      try {
        const cachedAreas = uni.getStorageSync('areaRowsCache')
        if (Array.isArray(cachedAreas) && cachedAreas.length) {
          this.areaRows = cachedAreas
        }
        const cachedQuota = uni.getStorageSync('remainingFutureQuota')
        if (cachedQuota !== '' && cachedQuota !== null && cachedQuota !== undefined) {
          this.remainingFutureQuota = Number(cachedQuota)
        }
      } catch (e) {}
    },
    isTimeAvailable(timeValue) {
      const now = new Date()
      const currentMinutes = now.getHours() * 60 + now.getMinutes()
      if (this.selectedDateIndex === 0) {
        return timeValue > currentMinutes + 30
      }
      return true
    },
    selectDate(index) {
      this.selectedDateIndex = index
      this.selectedTimeIndex = -1
      this.selectedStartTime = null
      this.selectedEndTime = null
      this.selectedStartIndex = -1
      this.selectedEndIndex = -1
      // 切换日期后，清空已选座位，避免时间/日期与座位不匹配
      this.seatName = '请选择座位'
      this.seatCurIndex = 0
      this.seatCurSid = null
    },
    selectTime(index) {
      const slot = this.timeSlots[index]
      if (!slot || !this.isTimeAvailable(slot.value)) return

      // 第一次点击（或重新选择）：设置起点，清空终点
      if (this.selectedStartIndex === -1 || index <= this.selectedStartIndex || this.selectedEndIndex !== -1) {
        this.selectedStartIndex = index
        this.selectedEndIndex = -1
        this.selectedStartTime = slot.value
        this.selectedEndTime = null
        this.selectedTimeIndex = index
        // 更改时间段后，需要重新选择座位
        this.seatName = '请选择座位'
        this.seatCurIndex = 0
        this.seatCurSid = null
        return
      }

      // 第二次点击（且在起点之后）：设置终点
      this.selectedEndIndex = index
      this.selectedEndTime = slot.value
      this.selectedTimeIndex = index
    },
    formatTime(minutes) {
      const hour = Math.floor(minutes / 60)
      const minute = minutes % 60
      return `${hour.toString().padStart(2, '0')}:${minute === 0 ? '00' : '30'}`
    },
    loadRemainingQuota() {
      const userInfo = this.getUser()
      if (!userInfo || !userInfo.uid) {
        this.remainingFutureQuota = null
        return
      }
      post('/user/getFutureReservationQuota', { uid: userInfo.uid })
        .then((res) => {
          if (res && res.remainingFutureQuota !== undefined && res.remainingFutureQuota !== null) {
            this.remainingFutureQuota = Number(res.remainingFutureQuota)
          }
        })
        .catch(() => {})
    },
    getUser() {
      try {
        const userInfo = uni.getStorageSync('userInfo')
        return userInfo || {}
      } catch (e) {
        return {}
      }
    },
    submit() {
      if (!this.canReserve) {
        uni.showToast({
          title: this.seatName === '请选择座位' ? '请选择座位' : '请选择预约时间',
          icon: 'none'
        })
        return
      }
      const now = new Date()
      if (now.getHours() >= 22) {
        uni.showToast({
          title: '22点之后无法预约',
          icon: 'none'
        })
        return
      }
      if (this.selectedStartTime === this.selectedEndTime) {
        uni.showToast({
          title: '请选择有效的时间段',
          icon: 'none'
        })
        return
      }
      const userInfo = this.getUser()
      if (!userInfo || !userInfo.uid) {
        uni.showToast({
          title: '请先登录',
          icon: 'none'
        })
        return
      }
      const sid = this.seatCurSid || (this.seatRows && this.seatRows[this.seatCurIndex] && this.seatRows[this.seatCurIndex].sid)
      if (!sid) {
        uni.showToast({
          title: '座位信息无效',
          icon: 'none'
        })
        return
      }
      const selectedDate = this.dateOptions[this.selectedDateIndex]
      const startDate = new Date(selectedDate.date)
      startDate.setHours(Math.floor(this.selectedStartTime / 60))
      startDate.setMinutes(this.selectedStartTime % 60)
      const endDate = new Date(selectedDate.date)
      endDate.setHours(Math.floor(this.selectedEndTime / 60))
      endDate.setMinutes(this.selectedEndTime % 60)
      const reservationData = {
        startTime: startDate.getTime(),
        endTime: endDate.getTime(),
        uid: userInfo.uid,
        sid
      }
      uni.showLoading({ title: '预约中...', mask: true })
      post('/user/addReservation', reservationData)
        .then((res) => {
          uni.hideLoading()
          if (res.code === 200) {
            try {
              if (res.remainingFutureQuota !== undefined && res.remainingFutureQuota !== null) {
                uni.setStorageSync('remainingFutureQuota', Number(res.remainingFutureQuota))
                this.remainingFutureQuota = Number(res.remainingFutureQuota)
              }
            } catch (e) {}
            uni.showToast({
              title: '预约成功',
              icon: 'success',
              duration: 1500
            })
            setTimeout(() => {
              // 标记本次是“刚刚完成预约”，用于只在这一次跳转到预约成功页
              try {
                uni.setStorageSync('justReserved', true)
              } catch (e) {}
              this.togglePage()
            }, 1500)
          } else {
            const limitText = '预约失败，已超过上限（最多3条未来预约）'
            const msg = res.msg || res.message || ''
            uni.showToast({
              title: msg.includes('上限') ? limitText : (msg || '预约失败，请重试'),
              icon: 'none'
            })
          }
        })
        .catch(() => {
          uni.hideLoading()
          uni.showToast({
            title: '预约失败，请重试',
            icon: 'error'
          })
        })
    },
    togglePage() {
      const userInfo = this.getUser()
      if (!userInfo || !userInfo.uid) return
      // 只有在“刚刚完成预约”时才跳转到预约成功页，避免每次进入座位页都被重定向
      let justReserved = false
      try {
        justReserved = !!uni.getStorageSync('justReserved')
      } catch (e) {
        justReserved = false
      }
      if (!justReserved) {
        return
      }
      post('/user/getReservationByUid', { uid: userInfo.uid })
        .then((res) => {
          if (res.rows && res.rows.length > 0) {
            res.rows.forEach((item) => {
              uni.setStorageSync('reservation', JSON.stringify(item))
              if (item.state === 0 || item.state === 3) {
                uni.redirectTo({
                  url: '/pages/seat/signed'
                })
              }
              if (item.state === 1) {
                uni.redirectTo({
                  url: '/pages/seat/using'
                })
              }
            })
            // 用完标记就清理，避免下次再进入还跳成功页
            try {
              uni.removeStorageSync('justReserved')
            } catch (e) {}
          }
        })
        .catch(() => {})
    },
    clickPop() {
      const areaComp = this.$refs.toggleArea
      const seat = this.seatRows && this.seatRows[this.seatCurIndex]
      if (!areaComp || !seat) return
      const area = areaComp.getArea && areaComp.getArea()
      if (area && seat) {
        this.seatName = area.subName + seat.row + seat.column
      }
    },
    getSeatRows() {
      const areaComp = this.$refs.toggleArea
      if (!areaComp) return
      const area = areaComp.getArea && areaComp.getArea()
      if (!area || !area.aid) return
      // 保存当前选中区域，用于给 Area 组件提供 rows/columns
      this.selectedArea = area
      post('/public/getAreaSeats', { area: area.aid })
        .then((res) => {
          this.seatRows = res.rows || []
        })
        .catch(() => {
          this.seatRows = []
        })
    },
    openSeatMap() {
      if (this.navLock) return
      if (!this.canChooseSeat) {
        uni.showToast({ title: '请先选择预约时间段', icon: 'none' })
        return
      }
      const areaComp = this.$refs.toggleArea
      if (!areaComp) return
      const area = areaComp.getArea && areaComp.getArea()
      if (!area || !area.aid) {
        uni.showToast({ title: '请先选择区域', icon: 'none' })
        return
      }
      // 计算当前选择的时间段（毫秒时间戳），传给选座页让后端按时间段判断可用座位
      const selectedDate = this.dateOptions[this.selectedDateIndex]
      const startDate = new Date(selectedDate.date)
      startDate.setHours(Math.floor(this.selectedStartTime / 60))
      startDate.setMinutes(this.selectedStartTime % 60)
      const endDate = new Date(selectedDate.date)
      endDate.setHours(Math.floor(this.selectedEndTime / 60))
      endDate.setMinutes(this.selectedEndTime % 60)
      const start = startDate.getTime()
      const end = endDate.getTime()
      const events = {
        selectSeat: ({ seat, index, seatName }) => {
          console.log('[Reservation] receive selectSeat:', seatName, 'index:', index, seat)
          this.seatCurIndex = index
          this.seatCurSid = seat && seat.sid ? seat.sid : null
          this.seatName = seatName
        }
      }
      this.navLock = true
      uni.navigateTo({
        url: `/pages/seatMap/index?aid=${area.aid}&rows=${area.rows}&columns=${area.columns}&subName=${encodeURIComponent(
          area.subName || ''
        )}&start=${start}&end=${end}`,
        events,
        complete: () => {
          setTimeout(() => {
            this.navLock = false
          }, 400)
        }
      })
    },
    seatClick(index) {
      if (!this.seatRows || !this.seatRows[index]) return
      const seat = this.seatRows[index]
      if (seat.type === 1 || seat.state === 1 || seat.state === 2) {
        seat.show = false
        return
      }
      this.seatCurIndex = index
      this.seatCurSid = seat.sid
      const areaComp = this.$refs.toggleArea
      const area = areaComp && areaComp.getArea && areaComp.getArea()
      if (area) {
        this.seatName = area.subName + seat.row + seat.column
      }
    }
  },
  onLoad() {
    this.loadCache()
    const user = uni.getStorageSync('userInfo')
    if (!user || !user.uid) {
      uni.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => {
        uni.navigateTo({ url: '/pages/login/index' })
      }, 400)
      return
    }
    get('/public/getArea').then((res) => {
      this.areaRows = res.rows || []
      uni.setStorageSync('areaRowsCache', this.areaRows)
      setTimeout(() => {
        this.getSeatRows()
      }, 100)
    }).finally(() => {
      this.loading = false
    })
    this.loadRemainingQuota()
    this.togglePage()
  },
  onShow() {
    this.loadCache()
    this.loadRemainingQuota()
    this.togglePage()
    // 从选座页带回选中的座位（本地存储），优先覆盖展示
    try {
      const selected = uni.getStorageSync('selectedSeatFromMap')
      if (selected && selected.seatName) {
        console.log('[Reservation] apply selectedSeatFromMap:', selected)
        this.seatName = selected.seatName
        if (typeof selected.index === 'number') {
          this.seatCurIndex = selected.index
        }
        if (selected.seat && selected.seat.sid) {
          this.seatCurSid = selected.seat.sid
        }
        // 用完即删，避免下次误用
        uni.removeStorageSync('selectedSeatFromMap')
      }
    } catch (e) {}
  }
}
</script>

<style lang="scss" scoped>
.reservation-container {
	min-height: 100vh;
  position: relative;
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

.reservation-skeleton {
  padding: 20rpx 24rpx;
}

.sk-nav,
.sk-card {
  background: #eef1f5;
  border-radius: 18rpx;
  margin-bottom: 18rpx;
}

.sk-nav {
  height: 88rpx;
}

.sk-card {
  height: 130rpx;
}

.sk-card.tall {
  height: 620rpx;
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

// 自定义导航栏
.custom-navbar {
	height: 88rpx;
  background: linear-gradient(135deg, #2b7de9 0%, #4ca0f1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
	padding: 0 32rpx;
	color: #fff;
	position: sticky;
	top: 0;
	z-index: 100;
}

.nav-title {
	font-size: 34rpx;
	font-weight: 600;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
  position: absolute;
  right: 20rpx;
}

.quota-display {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.2);
  padding: 8rpx 16rpx;
  border-radius: 20rpx;

  .quota-icon {
    font-size: 24rpx;
    margin-right: 6rpx;
  }

  .quota-text {
    font-size: 24rpx;
    font-weight: 600;
  }
}

// 区域选择部分
.area-section {
	background: #fff;
	margin: 24rpx;
	padding: 24rpx;
	border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(24, 71, 118, 0.08);
}

// 座位区域
.seat-section {
	margin: 24rpx;
	background: #fff;
	border-radius: 20rpx;
	overflow: hidden;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.08);
}

// 座位菜单
.seat-menu {
	padding: 20rpx;
}

.menu-item {
	display: flex;
	align-items: center;
	padding: 24rpx 32rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 16rpx;
	color: #fff;

	.menu-icon {
		font-size: 32rpx;
		margin-right: 16rpx;
	}

	.menu-text {
		font-size: 28rpx;
		font-weight: 500;
	}
}

// 选择信息卡片
.selection-card {
	background: #fff;
	margin: 24rpx;
	padding: 32rpx;
	border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(24, 71, 118, 0.08);
}

.info-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding-bottom: 24rpx;
	margin-bottom: 24rpx;
	border-bottom: 1rpx solid #f2f2f7;
}

.info-label {
	font-size: 28rpx;
	font-weight: 500;
	color: #1d1d1f;
}

.info-value {
	font-size: 28rpx;
	font-weight: 600;
  color: #2b7de9;

	&.placeholder {
		color: #8e8e93;
		font-weight: normal;
	}
}

// 时间选择器
.time-selector {
	.selector-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 24rpx;
	}

	.header-text {
		font-size: 28rpx;
		font-weight: 600;
		color: #1d1d1f;
	}

	.header-tip {
		font-size: 24rpx;
		color: #8e8e93;
	}
}

// 日期选择
.date-section {
	margin-bottom: 32rpx;
}

.date-scroll {
	white-space: nowrap;
}

.date-item {
	display: inline-flex;
	flex-direction: column;
	align-items: center;
	padding: 20rpx 24rpx;
	margin-right: 16rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
	min-width: 120rpx;
	transition: all 0.3s ease;

	&.selected {
  background: linear-gradient(135deg, #3f8ee8 0%, #58b5ee 100%);

		.date-week,
		.date-day,
		.date-month {
			color: #fff;
		}
	}

	.date-week {
		font-size: 24rpx;
		color: #8e8e93;
		margin-bottom: 4rpx;
	}

	.date-day {
		font-size: 36rpx;
		font-weight: 700;
		color: #1d1d1f;
		margin-bottom: 4rpx;
	}

	.date-month {
		font-size: 22rpx;
		color: #8e8e93;
	}
}

// 时间选择
.time-section {
	height: 300rpx;
	margin-bottom: 24rpx;
}

.time-scroll {
	height: 100%;
}

.time-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 24rpx 32rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
	margin-bottom: 16rpx;
	transition: all 0.3s ease;

	&.selected {
  background: linear-gradient(135deg, #3f8ee8 0%, #58b5ee 100%);

		.time-text {
			color: #fff;
		}
	}

	&.disabled {
		opacity: 0.5;
		background: #f2f2f7;

		.time-text {
			color: #c7c7cc;
		}
	}

	.time-text {
		font-size: 28rpx;
		font-weight: 500;
		color: #1d1d1f;
	}

	.time-status {
		font-size: 24rpx;
		color: #ff3b30;
	}
}

// 已选时间显示
.selected-time {
	display: flex;
	align-items: center;
	padding: 20rpx;
  background: linear-gradient(135deg, rgba(43, 125, 233, 0.1) 0%, rgba(82, 180, 255, 0.1) 100%);
	border-radius: 16rpx;
  border-left: 6rpx solid #2b7de9;

	.selected-label {
		font-size: 26rpx;
		color: #1d1d1f;
		font-weight: 500;
	}

	.selected-value {
		font-size: 26rpx;
    color: #2b7de9;
		font-weight: 600;
	}
}

// 预约按钮
.action-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(4rpx);
	padding: 20rpx 32rpx;
	box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
	z-index: 10;
}

.reservation-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
  background: linear-gradient(135deg, #3f8ee8 0%, #33b6b4 100%);
	border-radius: 44rpx;
  box-shadow: 0 4rpx 14rpx rgba(49, 140, 201, 0.24);
	transition: all 0.3s ease;

	&.disabled {
		opacity: 0.5;
		filter: grayscale(0.3);
	}

	&:active:not(.disabled) {
		transform: scale(0.98);
		opacity: 0.9;
	}

	.btn-icon {
		font-size: 32rpx;
		margin-right: 12rpx;
	}

	.btn-text {
		font-size: 32rpx;
		font-weight: 600;
		color: #fff;
	}
}
</style>
