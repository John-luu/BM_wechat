<template>
	<view class="area-wrapper" :style="wrapperStyleStr">
		<!-- 底部空白网格 -->
		<view class="room" :style="containerStyleStr">
			<view
        v-for="(item, index) in blankRows"
        :key="index"
        class="grid-item"
        :style="blankStylesStr[index]"
        @tap="blankClick(index)"
      >
				<view v-if="!item.show" class="seat" :class="batchSeatClasses[index]">
					<view v-if="batchSelectedFlags[index]" class="batch-selected-indicator">✓</view>
				</view>

				<!-- 替换 el-popover 为 uni-popup -->
				<view v-else>
					<view class="seat" :class="[index === lastBlankIndex ? 'seat-select' : '', batchSeatClasses[index]]">
						<view v-if="batchSelectedFlags[index]" class="batch-selected-indicator">✓</view>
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
		<view class="room overlay" :style="containerStyleStr">
			<view
				v-for="(item, index) in seatRows"
				:key="index"
				class="grid-item"
				:style="seatStylesStr[index]"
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

<script>
import uniPopup from '@dcloudio/uni-ui/lib/uni-popup/uni-popup.vue'
import SeatComponent from '@/components/seat.vue'
export default {
  components: { uniPopup, SeatComponent },
  props: {
    manageMode: { type: Boolean, default: false },
    batchMode: { type: Boolean, default: false },
    seatRows: { type: Array, default: () => [] },
    rows: { type: Number, default: 0 },
    columns: { type: Number, default: 0 },
    batchSelected: { type: Array, default: () => [] }
  },
  data() {
    return {
      blankRows: [],
      lastBlankIndex: -1,
      currentSeatIndex: -1,
      currentBlankIndex: -1
    }
  },
  computed: {
    blankCount() {
      return (this.blankRows || []).length
    },
    seatCount() {
      return (this.seatRows || []).length
    },
    // mp-weixin 对 style 绑定对象兼容性不稳定，这里统一输出 style 字符串，避免 left/top 失效导致堆叠
    wrapperStyleStr() {
      const cell = 80
      const padding = 16 // room 左右各 8rpx
      const w = this.columns * cell + padding
      const h = this.rows * cell + padding
      return `width:${w}rpx;height:${h}rpx;`
    },
    containerStyleStr() {
      const cell = 80
      const w = this.columns * cell
      const h = this.rows * cell
      return `width:${w}rpx;height:${h}rpx;`
    },
    blankStylesStr() {
      const styles = []
      const cell = 80
      const total = this.rows * this.columns
      for (let i = 0; i < total; i++) {
        const realIndex = i + 1
        const column = realIndex % this.columns === 0 ? this.columns : realIndex % this.columns
        const row = realIndex % this.columns === 0 ? Math.trunc(realIndex / this.columns) : Math.trunc(realIndex / this.columns) + 1
        styles.push(`left:${(column - 1) * cell}rpx;top:${(row - 1) * cell}rpx;`)
      }
      return styles
    },
    seatStylesStr() {
      const cell = 80
      return (this.seatRows || []).map((item) => `left:${(item.column - 1) * cell}rpx;top:${(item.row - 1) * cell}rpx;`)
    },
    batchSelectedFlags() {
      const total = this.rows * this.columns
      const flags = new Array(total).fill(false)
      if (!this.batchMode || !this.batchSelected || !this.batchSelected.length) return flags
      this.batchSelected.forEach((pos) => {
        const row = pos.row
        const column = pos.column
        if (row >= 1 && row <= this.rows && column >= 1 && column <= this.columns) {
          const index = (row - 1) * this.columns + (column - 1)
          flags[index] = true
        }
      })
      return flags
    },
    batchSeatClasses() {
      return this.batchSelectedFlags.map((flag) => (flag ? 'batch-selected' : ''))
    }
  },
  methods: {
    calcRowColumn(index) {
      const realIndex = index + 1
      const column = realIndex % this.columns === 0 ? this.columns : realIndex % this.columns
      const row = realIndex % this.columns === 0 ? Math.trunc(realIndex / this.columns) : Math.trunc(realIndex / this.columns) + 1
      return { realIndex, row, column }
    },
    isSelectedInBatch(index) {
      if (!this.batchMode || !this.batchSelected || !this.batchSelected.length) return false
      const { row, column } = this.calcRowColumn(index)
      return this.batchSelected.some((item) => item.row === row && item.column === column)
    },
    getBatchSeatClass(index) {
      if (!this.batchMode) return ''
      return this.isSelectedInBatch(index) ? 'batch-selected' : ''
    },
    closeLastPop() {
      this.blankRows.forEach((i) => (i.show = false))
      this.seatRows.forEach((i) => (i.show = false))
      this.currentSeatIndex = -1
      this.currentBlankIndex = -1
    },
    seatClick(index) {
      if (this.batchMode) {
        this.$emit('seatClick', index)
        return
      }
      this.closeLastPop()
      const seat = this.seatRows[index]
      if (!seat) return
      seat.show = true
      this.currentSeatIndex = index
      this.$nextTick(() => {
        if (this.$refs.seatPopup && this.$refs.seatPopup[index]) {
          this.$refs.seatPopup[index].open()
        }
      })
      this.$emit('seatClick', index)
    },
    blankClick(index) {
      if (!this.manageMode) return
      this.lastBlankIndex = index
      const { realIndex, row, column } = this.calcRowColumn(index)
      if (this.batchMode) {
        this.$emit('blankClick', realIndex, row, column)
        return
      }
      this.closeLastPop()
      const blank = this.blankRows[index]
      if (!blank) return
      blank.show = true
      this.currentBlankIndex = index
      this.$nextTick(() => {
        if (this.$refs.blankPopup && this.$refs.blankPopup[index]) {
          this.$refs.blankPopup[index].open()
        }
      })
      this.$emit('blankClick', realIndex, row, column)
    },
    closeSeatPop(index) {
      if (this.currentSeatIndex === index && this.seatRows[index]) {
        this.seatRows[index].show = false
        this.currentSeatIndex = -1
      }
    },
    closeBlankPop(index) {
      if (this.currentBlankIndex === index && this.blankRows[index]) {
        this.blankRows[index].show = false
        this.currentBlankIndex = -1
      }
    },
    initBlankRows() {
      this.blankRows.length = 0
      const total = this.rows * this.columns
      for (let i = 0; i < total; i++) {
        this.blankRows.push({ show: false })
      }
    },
    closeOnOutside() {
      this.closeLastPop()
    }
  },
  watch: {
    rows: {
      handler() {
        this.initBlankRows()
      },
      immediate: true
    },
    columns: {
      handler() {
        this.initBlankRows()
      },
      immediate: true
    },
    seatRows() {
      this.lastBlankIndex = -1
      this.currentSeatIndex = -1
      this.currentBlankIndex = -1
    },
    batchSelected: {
      handler() {},
      deep: true
    }
  },
  mounted() {
    this.initBlankRows()
    const first = (this.seatRows || [])[0]
    console.log(
      '[Area] mounted rows:',
      this.rows,
      'columns:',
      this.columns,
      'blankRows:',
      this.blankRows.length,
      'seatRows:',
      (this.seatRows || []).length,
      'wrapper:',
      this.wrapperStyleStr,
      'firstSeat:',
      first ? `${first.row},${first.column},type=${first.type},state=${first.state}` : 'none'
    )
  },
  beforeDestroy() {
    this.closeLastPop()
  }
}
</script>

<style lang="scss" scoped>
.area-wrapper {
	position: relative;
	display: inline-block;
	border-radius: 16rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
}

.room {
	position: relative;
	position: relative;

	/* 网格背景 - 高级渐变样式 */
	background: #fff;
	background-image: linear-gradient(to right, rgba(0, 0, 0, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.06) 1px, transparent 1px);
	background-size: 80rpx 80rpx;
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
	position: absolute;
	width: 80rpx;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.seat {
	width: 72rpx;
	height: 72rpx;
	border-radius: 12rpx;
	background: #eef2ff;
	border: 2rpx solid #9aa6b2;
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
		background: #dbeafe;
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
