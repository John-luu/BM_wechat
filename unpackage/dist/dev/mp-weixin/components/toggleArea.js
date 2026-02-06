"use strict";
const common_vendor = require("../common/vendor.js");
const _sfc_main = {
  __name: "toggleArea",
  props: {
    areaRows: {
      type: Array,
      default: () => []
    }
  },
  emits: ["changeArea"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const selectedAreaId = common_vendor.ref(null);
    const showDropdown = common_vendor.ref(false);
    const selectedArea = common_vendor.computed(() => {
      return props.areaRows.find((item) => item.aid === selectedAreaId.value);
    });
    common_vendor.computed(() => ({
      gridTemplateColumns: `repeat(${Math.min(form.columns, 8)}, 1fr)`,
      gridTemplateRows: `repeat(${Math.min(form.rows, 8)}, 1fr)`
    }));
    const toggleDropdown = () => {
      showDropdown.value = !showDropdown.value;
    };
    const selectArea = (area) => {
      selectedAreaId.value = area.aid;
      showDropdown.value = false;
      emit("changeArea", area);
    };
    common_vendor.watch(
      () => props.areaRows,
      (newRows) => {
        if (newRows && newRows.length > 0) {
          selectedAreaId.value = newRows[0].aid;
          emit("changeArea", newRows[0]);
        } else {
          selectedAreaId.value = null;
        }
      },
      { immediate: true }
    );
    return (_ctx, _cache) => {
      var _a, _b, _c;
      return common_vendor.e({
        a: (_a = __props.areaRows) == null ? void 0 : _a.length
      }, ((_b = __props.areaRows) == null ? void 0 : _b.length) ? common_vendor.e({
        b: common_vendor.t(((_c = selectedArea.value) == null ? void 0 : _c.areaName) || "请选择区域"),
        c: selectedArea.value
      }, selectedArea.value ? {
        d: common_vendor.t(selectedArea.value.subName),
        e: common_vendor.t(selectedArea.value.rows),
        f: common_vendor.t(selectedArea.value.columns)
      } : {}, {
        g: showDropdown.value ? 1 : "",
        h: common_vendor.o(toggleDropdown),
        i: showDropdown.value
      }, showDropdown.value ? {
        j: common_vendor.f(__props.areaRows, (item, k0, i0) => {
          return {
            a: common_vendor.t(item.areaName),
            b: common_vendor.t(item.rows),
            c: common_vendor.t(item.columns),
            d: common_vendor.t(item.subName),
            e: item.aid,
            f: selectedAreaId.value === item.aid ? 1 : "",
            g: common_vendor.o(($event) => selectArea(item), item.aid)
          };
        })
      } : {}) : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-ad9dc8b9"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../.sourcemap/mp-weixin/components/toggleArea.js.map
