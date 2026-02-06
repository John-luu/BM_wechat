<template>
	<view class="area-select-container">
		<!-- 区域选择卡片 -->
		<view class="select-card" v-if="areaRows?.length">
			<!-- 当前选择显示 -->
			<view class="selected-display" @tap="toggleDropdown">
				<view class="selected-content">
					<view class="selected-area">
						<view class="area-name">{{ selectedArea?.areaName || '请选择区域' }}</view>
						<view class="area-subname" v-if="selectedArea">{{ selectedArea.subName }} · {{ selectedArea.rows }}×{{ selectedArea.columns }}</view>
					</view>
					<view class="dropdown-icon" :class="{ open: showDropdown }">▼</view>
				</view>
			</view>

			<!-- 下拉菜单 -->
			<view class="dropdown-menu" v-if="showDropdown">
				<!-- 区域列表 -->
				<scroll-view class="area-list" scroll-y="true">
					<view v-for="item in areaRows" :key="item.aid" class="area-option" :class="{ selected: selectedAreaId === item.aid }" @tap="selectArea(item)">
						<view class="option-content">
							<view class="option-main">
								<view class="option-name">{{ item.areaName }}</view>
								<view class="option-dimensions">{{ item.rows }}×{{ item.columns }}</view>
							</view>
							<view class="option-subname">{{ item.subName }}</view>
						</view>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { get, post } from '@/utils/request';

const props = defineProps({
	areaRows: {
		type: Array,
		default: () => []
	}
});

const emit = defineEmits(['changeArea']);

// 状态
const selectedAreaId = ref(null);
const showDropdown = ref(false);

// 计算属性
const selectedArea = computed(() => {
	return props.areaRows.find((item) => item.aid === selectedAreaId.value);
});

const previewGridStyle = computed(() => ({
	gridTemplateColumns: `repeat(${Math.min(form.columns, 8)}, 1fr)`,
	gridTemplateRows: `repeat(${Math.min(form.rows, 8)}, 1fr)`
}));

// 方法
const toggleDropdown = () => {
	showDropdown.value = !showDropdown.value;
};

const selectArea = (area) => {
	selectedAreaId.value = area.aid;
	showDropdown.value = false;
	emit('changeArea', area);
};

// 监听
watch(
	() => props.areaRows,
	(newRows) => {
		if (newRows && newRows.length > 0) {
			selectedAreaId.value = newRows[0].aid;
			emit('changeArea', newRows[0]);
		} else {
			selectedAreaId.value = null;
		}
	},
	{ immediate: true }
);
</script>

<style lang="scss" scoped>
.area-select-container {
	margin: 32rpx;
}

// 选择卡片
.select-card {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 24rpx;
	padding: 32rpx;
	box-shadow: 0 8rpx 32rpx rgba(102, 126, 234, 0.3);
	position: relative;
	z-index: 10;
}

.selected-display {
	.selected-content {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.selected-area {
		flex: 1;
	}

	.area-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #fff;
		margin-bottom: 8rpx;
	}

	.area-subname {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	.dropdown-icon {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.8);
		transition: transform 0.3s ease;
		margin-left: 16rpx;

		&.open {
			transform: rotate(180deg);
		}
	}
}

// 下拉菜单
.dropdown-menu {
	background: #fff;
	border-radius: 16rpx;
	margin-top: 24rpx;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.15);
	overflow: hidden;
}

.area-list {
	max-height: 400rpx;
	padding: 16rpx 0;
}

.area-option {
	padding: 24rpx 32rpx;
	border-bottom: 1rpx solid #f2f2f7;

	&:active {
		background: #f8f9fa;
	}

	&.selected {
		background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
		border-left: 6rpx solid #667eea;
	}
}

.option-content {
	.option-main {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 8rpx;
	}

	.option-name {
		font-size: 28rpx;
		font-weight: 500;
		color: #1d1d1f;
		flex: 1;
	}

	.option-dimensions {
		font-size: 22rpx;
		color: #667eea;
		background: rgba(102, 126, 234, 0.1);
		padding: 4rpx 12rpx;
		border-radius: 20rpx;
		margin-left: 16rpx;
	}

	.option-subname {
		font-size: 24rpx;
		color: #8e8e93;
	}
}

// 操作按钮区域
.dropdown-actions {
	.action-divider {
		height: 1rpx;
		background: #f2f2f7;
		margin: 0 32rpx;
	}

	.action-buttons {
		padding: 16rpx 0;
	}

	.action-btn {
		display: flex;
		align-items: center;
		padding: 20rpx 32rpx;

		&:active {
			background: #f8f9fa;
		}
	}

	.action-icon {
		font-size: 28rpx;
		margin-right: 12rpx;
		font-weight: 500;
	}

	.action-text {
		font-size: 26rpx;
		color: #1d1d1f;
	}

	.add-btn .action-icon {
		color: #34c759;
	}

	.delete-btn .action-icon {
		color: #ff3b30;
	}
}

// 空状态
.empty-card {
	background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
	border-radius: 24rpx;
	padding: 80rpx 32rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
	border: 1rpx solid rgba(0, 0, 0, 0.05);
}

.empty-content {
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.empty-icon {
	font-size: 80rpx;
	margin-bottom: 24rpx;
	opacity: 0.5;
}

.empty-text {
	font-size: 30rpx;
	font-weight: 600;
	color: #1d1d1f;
	margin-bottom: 12rpx;
}

.empty-tip {
	font-size: 24rpx;
	color: #8e8e93;
	margin-bottom: 32rpx;
}

.empty-btn {
	display: flex;
	align-items: center;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	padding: 20rpx 48rpx;
	border-radius: 40rpx;
	box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);

	&:active {
		opacity: 0.9;
		transform: scale(0.98);
	}

	.btn-icon {
		font-size: 28rpx;
		color: #fff;
		margin-right: 12rpx;
		font-weight: 500;
	}

	.btn-text {
		font-size: 28rpx;
		font-weight: 500;
		color: #fff;
	}
}

// 添加区域弹窗
.add-popup {
	background: #fff;
	border-radius: 32rpx;
	width: 600rpx;
	max-width: 90vw;
	max-height: 80vh;
	display: flex;
	flex-direction: column;
}

.popup-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 40rpx 40rpx 32rpx;
	border-bottom: 1rpx solid #f2f2f7;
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
	font-size: 32rpx;
	color: #8e8e93;

	&:active {
		background: #e5e5ea;
	}
}

.popup-content {
	flex: 1;
	padding: 32rpx 40rpx;
	max-height: 500rpx;
}

.popup-footer {
	padding: 32rpx 40rpx;
	border-top: 1rpx solid #f2f2f7;
}

.footer-buttons {
	display: flex;
	gap: 24rpx;
}

.footer-btn {
	flex: 1;
	height: 88rpx;
	border-radius: 44rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30rpx;
	font-weight: 500;

	&:active {
		opacity: 0.9;
	}
}

.cancel-btn {
	background: #f2f2f7;
	color: #1d1d1f;

	&:active {
		background: #e5e5ea;
	}
}

.confirm-btn {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: #fff;
	box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);

	&.disabled {
		opacity: 0.5;
		filter: grayscale(0.3);
	}
}

// 表单样式
.form-item {
	margin-bottom: 40rpx;
}

.form-label {
	display: flex;
	align-items: center;
	margin-bottom: 16rpx;
}

.label-text {
	font-size: 28rpx;
	font-weight: 500;
	color: #1d1d1f;
	margin-right: 8rpx;
}

.label-required {
	color: #ff3b30;
	font-size: 24rpx;
}

.form-input {
	width: 100%;
	height: 80rpx;
	padding: 0 24rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
	border: 2rpx solid #e5e5ea;
	font-size: 28rpx;
	color: #1d1d1f;

	&:focus {
		border-color: #667eea;
		background: #fff;
	}
}

.placeholder {
	color: #c7c7cc;
}

.word-count {
	text-align: right;
	font-size: 24rpx;
	color: #8e8e93;
	margin-top: 8rpx;
}

.form-tip {
	font-size: 24rpx;
	color: #8e8e93;
	margin-top: 8rpx;
	line-height: 1.4;
}

// 尺寸输入
.dimension-inputs {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.dimension-group {
	flex: 1;
	position: relative;
}

.dimension-input {
	width: 100%;
	height: 80rpx;
	padding: 0 24rpx 0 80rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
	border: 2rpx solid #e5e5ea;
	font-size: 28rpx;
	color: #1d1d1f;
	text-align: center;

	&:focus {
		border-color: #667eea;
		background: #fff;
	}
}

.dimension-label {
	position: absolute;
	left: 24rpx;
	top: 50%;
	transform: translateY(-50%);
	font-size: 28rpx;
	color: #8e8e93;
}

.dimension-separator {
	font-size: 32rpx;
	font-weight: 600;
	color: #8e8e93;
}

// 座位预览
.seat-preview {
	margin-top: 16rpx;
}

.preview-grid {
	display: grid;
	gap: 8rpx;
	padding: 24rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
	max-height: 240rpx;
	overflow: auto;
}

.preview-seat {
	aspect-ratio: 1;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 8rpx;
	opacity: 0.6;
	transition: all 0.3s ease;
}

.preview-info {
	text-align: center;
	font-size: 24rpx;
	color: #8e8e93;
	margin-top: 16rpx;
}
</style>
