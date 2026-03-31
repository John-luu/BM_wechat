<template>
	<!-- 座位类型 0：普通座位 -->
	<view v-if="item.type === 0" class="seat-component seat-regular" :data-attr="getSeatLabel(item)">
		<!-- 座位主体 -->
		<view class="seat-main">
			<!-- 座位图标容器 -->
			<view class="seat-icon-container">
				<!-- 使用微信小程序兼容的图标或SVG -->
				<view class="seat-icon">
					<!-- 简化的座位SVG，使用view模拟 -->
					<view class="seat-svg">
						<view class="seat-top" :style="{ backgroundColor: getColor(item.state) }"></view>
						<view class="seat-middle" :style="{ backgroundColor: getColor(item.state) }"></view>
						<view class="seat-bottom" :style="{ backgroundColor: getColor(item.state) }"></view>
					</view>
				</view>

				<!-- 状态指示器 -->
				<view class="status-indicator" :style="{ backgroundColor: getColor(item.state) }"></view>
			</view>

			<!-- 座位编号 -->
			<view class="seat-number">
				{{ getSeatNumber(item) }}
			</view>
		</view>

		<!-- 光泽效果 -->
		<view class="seat-gloss"></view>

		<!-- 点击涟漪效果 -->
		<view class="ripple-effect" v-if="false"></view>
	</view>

	<!-- 座位类型 1：桌子 -->
	<view v-else-if="item.type === 1" class="seat-component seat-table" :data-attr="getSeatLabel(item)">
		<!-- 桌子主体 -->
		<view class="table-main">
			<!-- 桌面 -->
			<view class="table-top">
				<view class="table-surface">
					<!-- 木纹纹理 -->
					<view class="wood-grain grain-1"></view>
					<view class="wood-grain grain-2"></view>
					<view class="wood-grain grain-3"></view>
				</view>
			</view>

			<!-- 桌腿 -->
			<view class="table-legs">
				<view class="leg leg-1"></view>
				<view class="leg leg-2"></view>
				<view class="leg leg-3"></view>
				<view class="leg leg-4"></view>
			</view>
		</view>

		<!-- 桌子编号 -->
		<view class="table-number">
			{{ getTableNumber(item) }}
		</view>

		<!-- 光泽效果 -->
		<view class="table-gloss"></view>
	</view>
</template>

<script>
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    statusText() {
      const state = this.item.state
      switch (state) {
        case 0:
          return '可用'
        case 1:
          return '有约'
        default:
          return '占用'
      }
    }
  },
  methods: {
    getColor(state) {
      switch (state) {
        case 0:
          return '#31af0a'
        case 1:
          return '#8e8e93'
        default:
          return '#ff3b30'
      }
    },
    getSeatLabel(item) {
      return `${item.row}排${item.column}列`
    },
    getSeatNumber(item) {
      return `${item.row}-${item.column}`
    },
    getTableNumber(item) {
      return `T${item.row}-${item.column}`
    }
  }
}
</script>

<style lang="scss" scoped>
.seat-component {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 12rpx;
	overflow: hidden;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	box-sizing: border-box;

	&:active {
		transform: scale(0.95);
		opacity: 0.9;
	}
}

// 普通座位样式
.seat-regular {
	background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
	border: 2rpx solid #e5e5ea;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08), inset 0 1rpx 2rpx rgba(255, 255, 255, 0.8);

	.seat-main {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
	}

	.seat-icon-container {
		position: relative;
		/* 椅子整体再缩小一点，让格子更干净 */
		width: 46rpx;
		height: 46rpx;
		margin-bottom: 6rpx;
	}

	.seat-icon {
		width: 100%;
		height: 100%;
		position: relative;
	}

	.seat-svg {
		width: 100%;
		height: 100%;
		position: relative;

		/* 椅子：上面是宽靠背，中间是坐垫，下面两条椅腿，整体更直观 */
		.seat-top {
			position: absolute;
			top: 2rpx;
			left: 10%;
			width: 80%;
			height: 30%;
			border-radius: 8rpx 8rpx 4rpx 4rpx;
		}

		.seat-middle {
			position: absolute;
			top: 40%;
			left: 15%;
			width: 70%;
			height: 28%;
			border-radius: 6rpx;
		}

		.seat-bottom {
			position: absolute;
			bottom: 2rpx;
			left: 18%;
			width: 64%;
			height: 22%;
			display: flex;
			justify-content: space-between;
			align-items: flex-end;

			&::before,
			&::after {
				content: '';
				display: block;
				width: 8rpx;
				height: 100%;
				border-radius: 4rpx;
				background-color: inherit;
			}
		}
	}

	.status-indicator {
		position: absolute;
		top: -2rpx;
		right: -2rpx;
		width: 12rpx;
		height: 12rpx;
		border-radius: 50%;
		border: 2rpx solid #fff;
		box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
	}

	.seat-number {
		font-size: 16rpx;
		font-weight: 600;
		color: #1d1d1f;
		opacity: 0.8;
		text-shadow: 0 1rpx 2rpx rgba(255, 255, 255, 0.8);
	}

	.seat-gloss {
		position: absolute;
		top: -50%;
		left: -50%;
		width: 200%;
		height: 200%;
		background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.2) 50%, transparent 70%);
		transform: rotate(45deg);
		z-index: 1;
		animation: seatGloss 3s infinite linear;
	}
}

// 桌子样式
.seat-table {
	background: linear-gradient(135deg, #f9f9f9 0%, #f2f2f7 100%);
	border: 2rpx solid #d1d1d6;
	box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.1), inset 0 1rpx 2rpx rgba(255, 255, 255, 0.8);

	.table-main {
		position: relative;
		z-index: 2;
		/* 使用固定尺寸，避免百分比在小程序里不生效 */
		width: 60rpx;
		height: 46rpx;
	}

	.table-top {
		width: 100%;
		height: 70%;
		background: linear-gradient(135deg, #e0b877 0%, #c79755 100%);
		border-radius: 10rpx;
		position: relative;
		overflow: hidden;
		box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.22);

		.table-surface {
			width: 100%;
			height: 100%;
			position: relative;

			.wood-grain {
				position: absolute;
				background: linear-gradient(to right, transparent 0%, rgba(123, 101, 74, 0.6) 50%, transparent 100%);
				height: 2rpx;
				border-radius: 1rpx;

				&.grain-1 {
					top: 30%;
					left: 10%;
					right: 10%;
				}

				&.grain-2 {
					top: 50%;
					left: 15%;
					right: 15%;
				}

				&.grain-3 {
					top: 70%;
					left: 5%;
					right: 5%;
				}
			}
		}
	}

	.table-legs {
		display: flex;
		justify-content: space-between;
		padding: 0 18%;
		margin-top: 4rpx;

		.leg {
			width: 6rpx;
			height: 18rpx;
			background: linear-gradient(to bottom, #b68a52 0%, #8b6230 100%);
			border-radius: 3rpx;

			&:nth-child(1),
			&:nth-child(4) {
				transform: rotate(-10deg);
			}

			&:nth-child(2),
			&:nth-child(3) {
				transform: rotate(10deg);
			}
		}
	}

	.table-number {
		position: absolute;
		bottom: 8rpx;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 16rpx;
		font-weight: 600;
		color: #1d1d1f;
		opacity: 0.8;
		text-shadow: 0 1rpx 2rpx rgba(255, 255, 255, 0.8);
		z-index: 3;
	}

	.table-gloss {
		position: absolute;
		top: -50%;
		left: -50%;
		width: 200%;
		height: 200%;
		background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
		transform: rotate(45deg);
		z-index: 1;
		animation: tableGloss 4s infinite linear;
	}
}

// 动画效果
@keyframes seatGloss {
	0% {
		transform: translateX(-100%) translateY(-100%) rotate(45deg);
	}
	100% {
		transform: translateX(100%) translateY(100%) rotate(45deg);
	}
}

@keyframes tableGloss {
	0% {
		transform: translateX(-100%) translateY(-100%) rotate(45deg);
	}
	100% {
		transform: translateX(100%) translateY(100%) rotate(45deg);
	}
}

// 涟漪效果
.ripple-effect {
	position: absolute;
	top: 50%;
	left: 50%;
	width: 0;
	height: 0;
	border-radius: 50%;
	background: rgba(0, 122, 255, 0.3);
	transform: translate(-50%, -50%);
	z-index: 1;
	animation: ripple 0.6s ease-out;
}

@keyframes ripple {
	to {
		width: 200%;
		height: 200%;
		opacity: 0;
	}
}

// 状态标签（可选，如果需要显示状态文字）
.seat-status {
	position: absolute;
	bottom: -20rpx;
	left: 0;
	right: 0;
	text-align: center;
	font-size: 14rpx;
	font-weight: 500;
	color: #8e8e93;
	white-space: nowrap;
}

// 响应式调整
@media (max-width: 750rpx) {
	.seat-regular {
		.seat-number {
			font-size: 16rpx;
		}
	}

	.seat-table {
		.table-number {
			font-size: 14rpx;
		}
	}
}
</style>
