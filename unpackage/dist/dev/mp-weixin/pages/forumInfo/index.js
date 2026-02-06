"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const item = common_vendor.ref(null);
    const commentRows = common_vendor.ref([]);
    const contentStr = common_vendor.ref("");
    const update = async () => {
      if (!item.value)
        return;
      const res = await utils_request.post("/forum/getComment", {
        aid: item.value.id
      });
      commentRows.value = res.rows || [];
    };
    const submit = async () => {
      var _a;
      if (!contentStr.value.trim()) {
        common_vendor.index.showToast({ title: "请输入内容", icon: "none" });
        return;
      }
      await utils_request.post("/forum/insertComment", {
        aid: item.value.id,
        uid: (_a = common_vendor.index.getStorageSync("user")) == null ? void 0 : _a.uid,
        content: contentStr.value
      });
      common_vendor.index.showToast({ title: "发布成功", icon: "success" });
      contentStr.value = "";
      update();
    };
    const formatTime = (time) => {
      const diff = Date.now() - new Date(time).getTime();
      if (diff < 6e4)
        return "刚刚";
      if (diff < 36e5)
        return `${Math.floor(diff / 6e4)}分钟前`;
      if (diff < 864e5)
        return `${Math.floor(diff / 36e5)}小时前`;
      return new Date(time).toLocaleDateString();
    };
    common_vendor.onLoad(() => {
      item.value = JSON.parse(common_vendor.index.getStorageSync("forum"));
      update();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: item.value
      }, item.value ? {
        b: common_vendor.t(item.value.title),
        c: common_vendor.t(item.value.content)
      } : {}, {
        d: common_vendor.f(commentRows.value, (c, k0, i0) => {
          return {
            a: common_vendor.t(c.username || "匿名用户"),
            b: common_vendor.t(formatTime(c.datetime)),
            c: common_vendor.t(c.content),
            d: c.id
          };
        }),
        e: !commentRows.value.length
      }, !commentRows.value.length ? {} : {}, {
        f: common_vendor.o(submit),
        g: contentStr.value,
        h: common_vendor.o(($event) => contentStr.value = $event.detail.value),
        i: common_vendor.o(submit)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-237cf41c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/forumInfo/index.js.map
