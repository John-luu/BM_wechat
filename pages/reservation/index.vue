<template>
	<view class="reservation-container">
		<!-- 自定义导航栏 -->
		<view class="custom-navbar">
			<view class="nav-left">
				<!-- 左侧留空 -->
			</view>
			<view class="nav-title">预约座位</view>
			<view class="nav-right">
				<!-- 信用分显示 -->
				<view class="score-display">
					<text class="score-icon">⭐</text>
					<text class="score-text">{{ score }}</text>
				</view>
			</view>
		</view>

		<!-- 区域选择部分 -->
		<view class="area-section">
			<ToggleArea v-if="areaRows" ref="toggleArea" :area-rows="areaRows" @change-area="getSeatRows" />
			<HeadTip />
		</view>

		<!-- 座位区域 -->
		<view class="seat-section" v-if="seatRows">
			<Area ref="room" :seat-rows="seatRows" @seat-click="seatClick">
				<template #seatMenu>
					<view class="seat-menu">
						<view class="menu-item" @tap="clickPop">
							<text class="menu-icon">📅</text>
							<text class="menu-text">预约</text>
						</view>
					</view>
				</template>
			</Area>
		</view>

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
								selected: selectedTimeIndex === index,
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
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow, onLoad } from '@dcloudio/uni-app';
import { get, post } from '@/utils/request';
import Area from '@/components/area.vue';
import HeadTip from '@/components/headTip.vue';
import ToggleArea from '@/components/toggleArea.vue';

// 响应式数据
const areaRows = ref(null);
const seatRows = ref(null);
const seatCurIndex = ref(0);
const seatName = ref('请选择座位');
const score = ref(100);
const selectedDateIndex = ref(0);
const selectedTimeIndex = ref(-1);
const selectedStartTime = ref(null);
const selectedEndTime = ref(null);
const room = ref(null);
const toggleArea = ref(null);

// 生成未来7天日期选项
const dateOptions = computed(() => {
	const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
	const options = [];

	for (let i = 0; i < 7; i++) {
		const date = new Date();
		date.setDate(date.getDate() + i);

		options.push({
			date: date,
			week: days[date.getDay()],
			day: date.getDate(),
			month: date.getMonth() + 1,
			fullDate: date.toISOString().split('T')[0]
		});
	}

	return options;
});

// 生成时间槽（8:00-22:00，每半小时）
const timeSlots = computed(() => {
	const slots = [];
	const startHour = 8;
	const endHour = 22;

	for (let hour = startHour; hour < endHour; hour++) {
		for (let minute of [0, 30]) {
			const timeValue = hour * 60 + minute;
			const hourStr = hour.toString().padStart(2, '0');
			const minuteStr = minute === 0 ? '00' : '30';

			slots.push({
				label: `${hourStr}:${minuteStr}`,
				value: timeValue
			});
		}
	}

	return slots;
});

// 是否可以预约
const canReserve = computed(() => {
	return seatName.value !== '请选择座位' && selectedStartTime.value !== null && selectedEndTime.value !== null && selectedEndTime.value > selectedStartTime.value;
});

// 时间是否可用（根据当前时间判断）
const isTimeAvailable = (timeValue) => {
	const now = new Date();
	const currentMinutes = now.getHours() * 60 + now.getMinutes();

	// 如果是今天，时间必须在当前时间之后
	if (selectedDateIndex.value === 0) {
		return timeValue > currentMinutes + 30; // 至少提前30分钟预约
	}

	// 其他日期都可以
	return true;
};

// 选择日期
const selectDate = (index) => {
	selectedDateIndex.value = index;
	selectedTimeIndex.value = -1;
	selectedStartTime.value = null;
	selectedEndTime.value = null;
};

// 选择时间
const selectTime = (index) => {
	if (!isTimeAvailable(timeSlots.value[index].value)) return;

	selectedTimeIndex.value = index;
	const selectedTime = timeSlots.value[index].value;

	// 设置开始和结束时间（默认预约1小时）
	selectedStartTime.value = selectedTime;
	selectedEndTime.value = selectedTime + 60; // 1小时 = 60分钟

	// 如果结束时间超过22:00，调整到22:00
	if (selectedEndTime.value > 22 * 60) {
		selectedEndTime.value = 22 * 60;
	}
};

// 格式化时间显示
const formatTime = (minutes) => {
	const hour = Math.floor(minutes / 60);
	const minute = minutes % 60;
	return `${hour.toString().padStart(2, '0')}:${minute === 0 ? '00' : '30'}`;
};

// 页面加载
onLoad(() => {
	// 加载区域
	get('/public/getArea').then((res) => {
		areaRows.value = res.rows || [];

		// 延迟获取座位数据
		setTimeout(() => {
			getSeatRows();
		}, 100);
	});

	// 获取信用分
	getUserScore();

	// 检查未完成预约
	togglePage();
});

// 页面显示
onShow(() => {
	// 每次显示都检查预约状态
	togglePage();
});

// 获取信用分
const getUserScore = async () => {
	try {
		const userInfo = getUser();
		if (userInfo?.uid) {
			const res = await post('/user/getScore', { uid: userInfo.uid });
			if (res.score !== undefined) {
				score.value = res.score;
			}
		}
	} catch (error) {
		console.error('获取信用分失败:', error);
	}
};

// 获取用户信息
const getUser = () => {
	try {
		const userInfo = uni.getStorageSync('userInfo');
		return userInfo || {};
	} catch (e) {
		return {};
	}
};

// 提交预约
const submit = async () => {
	if (!canReserve.value) {
		uni.showToast({
			title: seatName.value === '请选择座位' ? '请选择座位' : '请选择预约时间',
			icon: 'none'
		});
		return;
	}

	// 检查当前时间是否超过22点
	const now = new Date();
	if (now.getHours() >= 22) {
		uni.showToast({
			title: '22点之后无法预约',
			icon: 'none'
		});
		return;
	}

	// 检查时间有效性
	if (selectedStartTime.value === selectedEndTime.value) {
		uni.showToast({
			title: '请选择有效的时间段',
			icon: 'none'
		});
		return;
	}

	const userInfo = getUser();
	if (!userInfo?.uid) {
		uni.showToast({
			title: '请先登录',
			icon: 'none'
		});
		return;
	}

	if (!seatRows.value || !seatRows.value[seatCurIndex.value]) {
		uni.showToast({
			title: '座位信息无效',
			icon: 'none'
		});
		return;
	}

	// 构建预约数据
	const selectedDate = dateOptions.value[selectedDateIndex.value];
	const startDate = new Date(selectedDate.date);
	startDate.setHours(Math.floor(selectedStartTime.value / 60));
	startDate.setMinutes(selectedStartTime.value % 60);

	const endDate = new Date(selectedDate.date);
	endDate.setHours(Math.floor(selectedEndTime.value / 60));
	endDate.setMinutes(selectedEndTime.value % 60);

	const reservationData = {
		startTime: startDate.getTime(),
		endTime: endDate.getTime(),
		uid: userInfo.uid,
		sid: seatRows.value[seatCurIndex.value].sid
	};

	// 显示加载中
	uni.showLoading({ title: '预约中...', mask: true });

	try {
		const res = await post('/user/addReservation', reservationData);

		uni.hideLoading();

		if (res.code === 200) {
			uni.showToast({
				title: '预约成功',
				icon: 'success',
				duration: 1500
			});

			// 延迟跳转
			setTimeout(() => {
				togglePage();
			}, 1500);
		} else {
			uni.showToast({
				title: res.message || '预约失败，当前已有预约',
				icon: 'error'
			});
		}
	} catch (error) {
		uni.hideLoading();
		uni.showToast({
			title: '预约失败，请重试',
			icon: 'error'
		});
	}
};

// 判断是否跳转到签到/使用页
const togglePage = async () => {
	try {
		const userInfo = getUser();
		if (!userInfo?.uid) return;

		const res = await post('/user/getReservationByUid', { uid: userInfo.uid });

		if (res.rows && res.rows.length > 0) {
			res.rows.forEach((item) => {
				uni.setStorageSync('reservation', JSON.stringify(item));

				if (item.state === 0 || item.state === 3) {
					// 跳转到签到页面
					uni.redirectTo({
						url: '/pages/seat/signed'
					});
				}

				if (item.state === 1) {
					// 跳转到使用中页面
					uni.redirectTo({
						url: '/pages/seat/using'
					});
				}
			});
		}
	} catch (error) {
		console.error('检查预约状态失败:', error);
	}
};

// 点击座位弹出显示
const clickPop = () => {
	if (!toggleArea.value || !seatRows.value[seatCurIndex.value]) return;

	const area = toggleArea.value.getArea?.();
	const seat = seatRows.value[seatCurIndex.value];

	if (area && seat) {
		seatName.value = area.subName + seat.row + seat.column;
	}
};

// 获取当前区域座位
const getSeatRows = async () => {
	if (!toggleArea.value) return;

	const area = toggleArea.value.getArea?.();
	if (!area?.aid) return;

	try {
		const res = await post('/public/getAreaSeats', { area: area.aid });
		seatRows.value = res.rows || [];
	} catch (error) {
		console.error('获取座位失败:', error);
		seatRows.value = [];
	}
};

// 点击座位
const seatClick = (index) => {
	if (!seatRows.value || !seatRows.value[index]) return;

	const seat = seatRows.value[index];

	// 不可用座位（桌子、占用、有约）
	if (seat.type === 1 || seat.state === 1 || seat.state === 2) {
		seat.show = false;
		return;
	}

	seatCurIndex.value = index;
	// 自动更新座位名称
	const area = toggleArea.value?.getArea?.();
	if (area) {
		seatName.value = area.subName + seat.row + seat.column;
	}
};
</script>

<style lang="scss" scoped>
.reservation-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
	padding-bottom: 120rpx;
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

.nav-title {
	font-size: 34rpx;
	font-weight: 600;
}

.score-display {
	display: flex;
	align-items: center;
	background: rgba(255, 255, 255, 0.2);
	padding: 8rpx 16rpx;
	border-radius: 20rpx;

	.score-icon {
		font-size: 28rpx;
		margin-right: 8rpx;
	}

	.score-text {
		font-size: 28rpx;
		font-weight: 600;
	}
}

// 区域选择部分
.area-section {
	background: #fff;
	margin: 24rpx;
	padding: 24rpx;
	border-radius: 20rpx;
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.08);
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
	box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.08);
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
	color: #667eea;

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
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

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
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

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
	background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
	border-radius: 16rpx;
	border-left: 6rpx solid #667eea;

	.selected-label {
		font-size: 26rpx;
		color: #1d1d1f;
		font-weight: 500;
	}

	.selected-value {
		font-size: 26rpx;
		color: #667eea;
		font-weight: 600;
	}
}

// 预约按钮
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

.reservation-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 44rpx;
	box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);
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
