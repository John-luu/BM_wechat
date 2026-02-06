"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const user = common_vendor.ref({});
    const rows = common_vendor.ref([]);
    const score = common_vendor.ref(100);
    const getUser = () => {
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        return userInfo || {};
      } catch (e) {
        return {};
      }
    };
    const getUserInitial = common_vendor.computed(() => {
      const name = user.value.username || "";
      return name.charAt(0).toUpperCase() || "U";
    });
    const getScoreClass = common_vendor.computed(() => {
      if (score.value >= 80)
        return "score-high";
      if (score.value >= 60)
        return "score-medium";
      return "score-low";
    });
    const getTime = (timestamp) => {
      if (!timestamp)
        return "";
      const date = new Date(timestamp);
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes() === 0 ? "00" : "30";
      return `${hours}:${minutes}`;
    };
    const fetchScore = async () => {
      try {
        const res = await utils_request.post("/user/getScore", {
          uid: user.value.uid
        });
        if (res.score !== void 0) {
          score.value = res.score;
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/mine/index.vue:129", "获取信用分失败:", error);
      }
    };
    common_vendor.onShow(() => {
      user.value = getUser();
      if (user.value && user.value.uid) {
        fetchScore();
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(getUserInitial.value),
        b: common_vendor.t(user.value.username || "匿名用户"),
        c: common_vendor.t(user.value.uid),
        d: common_vendor.t(score.value),
        e: `${Math.min(score.value, 100)}%`,
        f: common_vendor.n(getScoreClass.value),
        g: rows.value.length === 0
      }, rows.value.length === 0 ? {} : {
        h: common_vendor.f(rows.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(item.areaName || "区域"),
            b: common_vendor.t(item.subName || ""),
            c: common_vendor.t(item.row || ""),
            d: common_vendor.t(item.column || ""),
            e: common_vendor.t(getTime(item.startTime)),
            f: common_vendor.t(getTime(item.endTime)),
            g: item.rid
          };
        })
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-569e925a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/mine/index.js.map
