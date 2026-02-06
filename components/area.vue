<template>
	<view class="area-wrapper">
		<!-- 底部空白网格 -->
		<view class="room" :style="gridStyle">
			<view v-for="(item, index) in blankRows" :key="index" class="grid-item" @tap="blankClick(index)">
				<view v-if="!item.show" class="seat" :class="getBatchSeatClass(index)">
					<view v-if="isSelectedInBatch(index)" class="batch-selected-indicator">✓</view>
				</view>

				<!-- 替换 el-popover 为 uni-popup -->
				<view v-else>
					<view class="seat" :class="[index === lastBlankIndex ? 'seat-select' : '', getBatchSeatClass(index)]">
						<view v-if="isSelectedInBatch(index)" class="batch-selected-indicator">✓</view>
					</view>

					<!-- 弹出菜单 -->
					<uni-popup ref="blankPopup" type="bottom" :mask-click="true" @maskClick="closeBlankPop(index)">
						<view class="popup-content">
							<slot name="blankMenu" />
						</view>
					</uni-popup>
				</view>
			</view>
		</view>

		<!-- 座位层 -->
		<view class="room overlay" :style="gridStyle">
			<view
				v-for="(item, index) in seatRows"
				:key="index"
				class="grid-item"
				:style="{
					gridRow: item.row,
					gridColumn: item.column
				}"
				@tap="seatClick(index)"
			>
				<SeatComponent v-if="!item.show" :item="item" />

				<!-- 替换 el-popover 为 uni-popup -->
				<view v-else>
					<SeatComponent :item="item" />

					<!-- 弹出菜单 -->
					<uni-popup ref="seatPopup" type="bottom" :mask-click="true" @maskClick="closeSeatPop(index)">
						<view class="popup-content">
							<slot name="seatMenu" />
						</view>
					</uni-popup>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch, nextTick } from 'vue';
import { onShow, onHide } from '@dcloudio/uni-app';

// 导入 uni-popup
import uniPopup from '@dcloudio/uni-ui/lib/uni-popup/uni-popup.vue';

/* ================= props ================= */
interface BatchPosition {
	row: number;
	column: number;
}

interface SeatItem {
	row: number;
	column: number;
	show: boolean;
	[key: string]: any;
}

const props = withDefaults(
	defineProps<{
		manageMode?: boolean;
		batchMode?: boolean;
		seatRows: SeatItem[];
		rows: number;
		columns: number;
		batchSelected?: BatchPosition[];
	}>(),
	{
		manageMode: false,
		batchMode: false,
		seatRows: () => [],
		rows: 0,
		columns: 0,
		batchSelected: () => []
	}
);

const emit = defineEmits<{
	(e: 'seatClick', index: number): void;
	(e: 'blankClick', realIndex: number, row: number, column: number): void;
}>();

/* ================= state ================= */
const blankRows = reactive<{ show: boolean }[]>([]);
const lastBlankIndex = ref(-1);
const currentSeatIndex = ref(-1);
const currentBlankIndex = ref(-1);

// popup refs
const seatPopup = ref<any>(null);
const blankPopup = ref<any>(null);

/* ================= utils ================= */
const calcRowColumn = (index: number) => {
	const realIndex = index + 1;
	const column = realIndex % props.columns === 0 ? props.columns : realIndex % props.columns;
	const row = realIndex % props.columns === 0 ? Math.trunc(realIndex / props.columns) : Math.trunc(realIndex / props.columns) + 1;

	return { realIndex, row, column };
};

/* ================= methods ================= */
const isSelectedInBatch = (index: number) => {
	if (!props.batchMode || !props.batchSelected?.length) return false;
	const { row, column } = calcRowColumn(index);
	return props.batchSelected.some((item) => item.row === row && item.column === column);
};

const getBatchSeatClass = (index: number) => {
	if (!props.batchMode) return '';
	return isSelectedInBatch(index) ? 'batch-selected' : '';
};

const closeLastPop = () => {
	blankRows.forEach((i) => (i.show = false));
	props.seatRows.forEach((i) => (i.show = false));
	currentSeatIndex.value = -1;
	currentBlankIndex.value = -1;
};

// 暴露方法给父组件
defineExpose({
	closeLastPop
});

const seatClick = (index: number) => {
	if (props.batchMode) {
		emit('seatClick', index);
		return;
	}

	closeLastPop();
	const seat = props.seatRows[index];
	if (!seat) return;

	seat.show = true;
	currentSeatIndex.value = index;

	// 延迟打开 popup，确保 DOM 更新
	nextTick(() => {
		if (seatPopup.value && seatPopup.value[index]) {
			seatPopup.value[index].open();
		}
	});

	emit('seatClick', index);
};

const blankClick = (index: number) => {
	if (!props.manageMode) return;

	lastBlankIndex.value = index;
	const { realIndex, row, column } = calcRowColumn(index);

	if (props.batchMode) {
		emit('blankClick', realIndex, row, column);
		return;
	}

	closeLastPop();
	const blank = blankRows[index];
	if (!blank) return;

	blank.show = true;
	currentBlankIndex.value = index;

	// 延迟打开 popup，确保 DOM 更新
	nextTick(() => {
		if (blankPopup.value && blankPopup.value[index]) {
			blankPopup.value[index].open();
		}
	});

	emit('blankClick', realIndex, row, column);
};

// 关闭座位 popup
const closeSeatPop = (index: number) => {
	if (currentSeatIndex.value === index && props.seatRows[index]) {
		props.seatRows[index].show = false;
		currentSeatIndex.value = -1;
	}
};

// 关闭空白 popup
const closeBlankPop = (index: number) => {
	if (currentBlankIndex.value === index && blankRows[index]) {
		blankRows[index].show = false;
		currentBlankIndex.value = -1;
	}
};

const initBlankRows = () => {
	blankRows.length = 0;
	const total = props.rows * props.columns;
	for (let i = 0; i < total; i++) {
		blankRows.push({ show: false });
	}
};

const closeOnOutside = () => {
	closeLastPop();
};

/* ================= lifecycle ================= */
onMounted(() => {
	initBlankRows();
	// 微信小程序中不需要全局点击事件，uni-popup 自带 mask-click 处理
});

onUnmounted(() => {
	closeLastPop();
});

/* ================= watch ================= */
watch(
	() => [props.rows, props.columns],
	() => initBlankRows(),
	{ immediate: true }
);

watch(
	() => props.seatRows,
	() => {
		lastBlankIndex.value = -1;
		currentSeatIndex.value = -1;
		currentBlankIndex.value = -1;
	}
);

watch(
	() => props.batchSelected,
	() => {},
	{ deep: true }
);

/* ================= computed ================= */
const gridStyle = computed(() => ({
	gridTemplateRows: `repeat(${props.rows}, 80rpx)`,
	gridTemplateColumns: `repeat(${props.columns}, 80rpx)`
}));
</script>

<style lang="scss" scoped>
.area-wrapper {
	position: relative;
	width: max-content;
	height: max-content;
	border-radius: 16rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
}

.room {
	display: grid;
	position: relative;

	/* 单个格子尺寸（和 gridStyle 保持一致） */
	--cell-size: 80rpx;

	/* 网格背景 - 高级渐变样式 */
	background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
	background-image: linear-gradient(to right, rgba(0, 0, 0, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
	background-size: var(--cell-size) var(--cell-size);
	border-radius: 16rpx;
	padding: 8rpx;
}

.overlay {
	position: absolute;
	top: 8rpx;
	left: 8rpx;
	right: 8rpx;
	bottom: 8rpx;
	pointer-events: none;
	background: transparent;
}

.overlay .grid-item,
.overlay .seat {
	pointer-events: auto;
}

.grid-item {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.seat {
	width: 72rpx;
	height: 72rpx;
	border-radius: 12rpx;
	background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
	border: 2rpx solid #e9ecef;
	position: relative;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);

	&:active {
		transform: scale(0.95);
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
	}

	&.seat-select {
		border-color: #007aff;
		box-shadow: 0 0 0 3rpx rgba(0, 122, 255, 0.2);
		background: linear-gradient(135deg, rgba(0, 122, 255, 0.1) 0%, rgba(0, 122, 255, 0.05) 100%);
	}
}

.batch-selected {
	background: linear-gradient(135deg, #007aff 0%, #0056cc 100%) !important;
	border-color: #0056cc !important;
	box-shadow: 0 4rpx 16rpx rgba(0, 122, 255, 0.3) !important;
}

.batch-selected-indicator {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	color: #fff;
	font-weight: 700;
	font-size: 32rpx;
	z-index: 10;
	text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
}

// 空网格项样式
.grid-item::before {
	content: '';
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background: rgba(0, 0, 0, 0.1);
	opacity: 0.5;
}

// 装饰性网格线
.room::before {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	border-radius: 12rpx;
	border: 2rpx solid rgba(0, 122, 255, 0.1);
	pointer-events: none;
	z-index: 1;
}

// 弹出菜单样式
.popup-content {
	background: #fff;
	border-radius: 24rpx 24rpx 0 0;
	padding: 40rpx;
	min-height: 200rpx;
}

// 响应式调整
@media (max-width: 750rpx) {
	.room {
		--cell-size: 70rpx;
		grid-template-rows: repeat(v-bind('props.rows'), 70rpx);
		grid-template-columns: repeat(v-bind('props.columns'), 70rpx);
	}

	.seat {
		width: 62rpx;
		height: 62rpx;
	}
}

// 动画效果
@keyframes fadeIn {
	from {
		opacity: 0;
		transform: scale(0.8);
	}
	to {
		opacity: 1;
		transform: scale(1);
	}
}

.grid-item {
	animation: fadeIn 0.3s ease-out;
}

// 悬停效果（小程序中通过 :active 模拟）
.seat:active {
	animation: pulse 0.2s ease;
}

@keyframes pulse {
	0% {
		transform: scale(1);
	}
	50% {
		transform: scale(0.95);
	}
	100% {
		transform: scale(1);
	}
}
</style>
