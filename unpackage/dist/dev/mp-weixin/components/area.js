"use strict";
const common_vendor = require("../common/vendor.js");
if (!Array) {
  const _component_SeatComponent = common_vendor.resolveComponent("SeatComponent");
  _component_SeatComponent();
}
if (!Math) {
  uniPopup();
}
const uniPopup = () => "../node-modules/@dcloudio/uni-ui/lib/uni-popup/uni-popup.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "area",
  props: {
    manageMode: { type: Boolean, default: false },
    batchMode: { type: Boolean, default: false },
    seatRows: { default: () => [] },
    rows: { default: 0 },
    columns: { default: 0 },
    batchSelected: { default: () => [] }
  },
  emits: ["seatClick", "blankClick"],
  setup(__props, { expose: __expose, emit: __emit }) {
    common_vendor.useCssVars((_ctx) => ({
      "6aab5b7f": props.rows,
      "20f69477": props.columns
    }));
    const props = __props;
    const emit = __emit;
    const blankRows = common_vendor.reactive([]);
    const lastBlankIndex = common_vendor.ref(-1);
    const currentSeatIndex = common_vendor.ref(-1);
    const currentBlankIndex = common_vendor.ref(-1);
    const seatPopup = common_vendor.ref(null);
    const blankPopup = common_vendor.ref(null);
    const calcRowColumn = (index) => {
      const realIndex = index + 1;
      const column = realIndex % props.columns === 0 ? props.columns : realIndex % props.columns;
      const row = realIndex % props.columns === 0 ? Math.trunc(realIndex / props.columns) : Math.trunc(realIndex / props.columns) + 1;
      return { realIndex, row, column };
    };
    const isSelectedInBatch = (index) => {
      var _a;
      if (!props.batchMode || !((_a = props.batchSelected) == null ? void 0 : _a.length))
        return false;
      const { row, column } = calcRowColumn(index);
      return props.batchSelected.some((item) => item.row === row && item.column === column);
    };
    const getBatchSeatClass = (index) => {
      if (!props.batchMode)
        return "";
      return isSelectedInBatch(index) ? "batch-selected" : "";
    };
    const closeLastPop = () => {
      blankRows.forEach((i) => i.show = false);
      props.seatRows.forEach((i) => i.show = false);
      currentSeatIndex.value = -1;
      currentBlankIndex.value = -1;
    };
    __expose({
      closeLastPop
    });
    const seatClick = (index) => {
      if (props.batchMode) {
        emit("seatClick", index);
        return;
      }
      closeLastPop();
      const seat = props.seatRows[index];
      if (!seat)
        return;
      seat.show = true;
      currentSeatIndex.value = index;
      common_vendor.nextTick$1(() => {
        if (seatPopup.value && seatPopup.value[index]) {
          seatPopup.value[index].open();
        }
      });
      emit("seatClick", index);
    };
    const blankClick = (index) => {
      if (!props.manageMode)
        return;
      lastBlankIndex.value = index;
      const { realIndex, row, column } = calcRowColumn(index);
      if (props.batchMode) {
        emit("blankClick", realIndex, row, column);
        return;
      }
      closeLastPop();
      const blank = blankRows[index];
      if (!blank)
        return;
      blank.show = true;
      currentBlankIndex.value = index;
      common_vendor.nextTick$1(() => {
        if (blankPopup.value && blankPopup.value[index]) {
          blankPopup.value[index].open();
        }
      });
      emit("blankClick", realIndex, row, column);
    };
    const closeSeatPop = (index) => {
      if (currentSeatIndex.value === index && props.seatRows[index]) {
        props.seatRows[index].show = false;
        currentSeatIndex.value = -1;
      }
    };
    const closeBlankPop = (index) => {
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
    common_vendor.onMounted(() => {
      initBlankRows();
    });
    common_vendor.onUnmounted(() => {
      closeLastPop();
    });
    common_vendor.watch(
      () => [props.rows, props.columns],
      () => initBlankRows(),
      { immediate: true }
    );
    common_vendor.watch(
      () => props.seatRows,
      () => {
        lastBlankIndex.value = -1;
        currentSeatIndex.value = -1;
        currentBlankIndex.value = -1;
      }
    );
    common_vendor.watch(
      () => props.batchSelected,
      () => {
      },
      { deep: true }
    );
    const gridStyle = common_vendor.computed(() => ({
      gridTemplateRows: `repeat(${props.rows}, 80rpx)`,
      gridTemplateColumns: `repeat(${props.columns}, 80rpx)`
    }));
    return (_ctx, _cache) => {
      return {
        a: common_vendor.f(blankRows, (item, index, i0) => {
          return common_vendor.e({
            a: !item.show
          }, !item.show ? common_vendor.e({
            b: isSelectedInBatch(index)
          }, isSelectedInBatch(index) ? {} : {}, {
            c: common_vendor.n(getBatchSeatClass(index))
          }) : common_vendor.e({
            d: isSelectedInBatch(index)
          }, isSelectedInBatch(index) ? {} : {}, {
            e: common_vendor.n(index === lastBlankIndex.value ? "seat-select" : ""),
            f: common_vendor.n(getBatchSeatClass(index)),
            g: common_vendor.sr(blankPopup, "0fc47d64-0-" + i0, {
              "k": "blankPopup",
              "f": 1
            }),
            h: common_vendor.o(($event) => closeBlankPop(index), index),
            i: "0fc47d64-0-" + i0,
            j: common_vendor.p({
              type: "bottom",
              ["mask-click"]: true
            })
          }), {
            k: index,
            l: common_vendor.o(($event) => blankClick(index), index)
          });
        }),
        b: common_vendor.s(gridStyle.value),
        c: common_vendor.f(_ctx.seatRows, (item, index, i0) => {
          return common_vendor.e({
            a: !item.show
          }, !item.show ? {
            b: "0fc47d64-1-" + i0,
            c: common_vendor.p({
              item
            })
          } : {
            d: "0fc47d64-2-" + i0,
            e: common_vendor.p({
              item
            }),
            f: common_vendor.sr(seatPopup, "0fc47d64-3-" + i0, {
              "k": "seatPopup",
              "f": 1
            }),
            g: common_vendor.o(($event) => closeSeatPop(index), index),
            h: "0fc47d64-3-" + i0,
            i: common_vendor.p({
              type: "bottom",
              ["mask-click"]: true
            })
          }, {
            j: index,
            k: item.row,
            l: item.column,
            m: common_vendor.o(($event) => seatClick(index), index)
          });
        }),
        d: common_vendor.s(gridStyle.value),
        e: common_vendor.s(_ctx.__cssVars())
      };
    };
  }
});
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-0fc47d64"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../.sourcemap/mp-weixin/components/area.js.map
