"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
if (!Array) {
  const _component_uni_popup = common_vendor.resolveComponent("uni-popup");
  _component_uni_popup();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const rows = common_vendor.ref([]);
    const announceRows = common_vendor.ref([]);
    const currentAnnounce = common_vendor.ref(null);
    const announcePopup = common_vendor.ref(null);
    const fetchData = async () => {
      try {
        const forumRes = await utils_request.get("/forum/getArticle");
        rows.value = forumRes.rows || [];
        const announceRes = await utils_request.get("/admin/getAnnounce");
        announceRows.value = announceRes.rows || [];
        if (announceRows.value.length > 0) {
          const latest = announceRows.value[0];
          const lastId = common_vendor.index.getStorageSync("lastAnnounceId");
          if (String(latest.id) !== lastId) {
            currentAnnounce.value = latest;
            common_vendor.nextTick$1(() => {
              if (announcePopup.value) {
                announcePopup.value.open();
              }
            });
          }
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/forum/index.vue:107", "获取数据失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      }
    };
    const isNewAnnounce = (item) => {
      if (!item || !item.datetime)
        return false;
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1e3;
      return now - item.datetime < oneDay;
    };
    const openAnnounce = (item) => {
      currentAnnounce.value = item;
      announcePopup.value.open();
    };
    const closeAnnounce = () => {
      announcePopup.value.close();
      if (currentAnnounce.value) {
        common_vendor.index.setStorageSync("lastAnnounceId", String(currentAnnounce.value.id));
      }
    };
    const forumInfo = (item) => {
      common_vendor.index.setStorageSync("forum", JSON.stringify(item));
      common_vendor.index.navigateTo({
        url: "/pages/forumInfo/index"
      });
    };
    const goToPublish = () => {
      common_vendor.index.navigateTo({
        url: "/pages/publicForum/index"
      });
    };
    const formatTime = (timestamp) => {
      if (!timestamp)
        return "";
      const date = new Date(timestamp);
      const now = /* @__PURE__ */ new Date();
      const diff = now.getTime() - date.getTime();
      if (diff < 6e4)
        return "刚刚";
      if (diff < 36e5)
        return `${Math.floor(diff / 6e4)}分钟前`;
      if (diff < 864e5)
        return `${Math.floor(diff / 36e5)}小时前`;
      if (diff < 6048e5)
        return `${Math.floor(diff / 864e5)}天前`;
      return `${date.getMonth() + 1}-${date.getDate()} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
    };
    common_vendor.onLoad(() => {
      fetchData();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(announceRows.value, (item, k0, i0) => {
          return common_vendor.e({
            a: isNewAnnounce(item)
          }, isNewAnnounce(item) ? {} : {}, {
            b: common_vendor.t(item.title),
            c: common_vendor.t(item.content),
            d: item.id,
            e: common_vendor.o(($event) => openAnnounce(item), item.id)
          });
        }),
        b: common_vendor.o(goToPublish),
        c: common_vendor.f(rows.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(item.title),
            b: common_vendor.t(formatTime(item.datetime)),
            c: common_vendor.t(item.content),
            d: common_vendor.t(item.userId || "匿名"),
            e: item.id,
            f: common_vendor.o(($event) => forumInfo(item), item.id)
          };
        }),
        d: currentAnnounce.value
      }, currentAnnounce.value ? common_vendor.e({
        e: common_vendor.o(closeAnnounce),
        f: isNewAnnounce(currentAnnounce.value)
      }, isNewAnnounce(currentAnnounce.value) ? {} : {}, {
        g: common_vendor.t(currentAnnounce.value.title),
        h: common_vendor.t(currentAnnounce.value.content)
      }) : {}, {
        i: common_vendor.sr(announcePopup, "0e21892e-0", {
          "k": "announcePopup"
        }),
        j: common_vendor.p({
          type: "bottom",
          ["mask-click"]: true
        })
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-0e21892e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/forum/index.js.map
