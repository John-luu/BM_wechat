"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const titleStr = common_vendor.ref("");
    const contentStr = common_vendor.ref("");
    const canPublish = common_vendor.computed(() => {
      return titleStr.value.trim().length > 0 && contentStr.value.trim().length > 0;
    });
    const getUserInfo = () => {
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        return userInfo || { uid: "" };
      } catch (e) {
        return { uid: "" };
      }
    };
    const handleSubmit = async () => {
      if (!canPublish.value) {
        common_vendor.index.showToast({
          title: "请填写标题和内容",
          icon: "none",
          duration: 2e3
        });
        return;
      }
      common_vendor.index.showLoading({
        title: "发布中...",
        mask: true
      });
      try {
        const userInfo = getUserInfo();
        const res = await utils_request.post("/forum/insertArticle", {
          uid: userInfo.uid || "",
          title: titleStr.value.trim(),
          content: contentStr.value.trim()
        });
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "发布成功",
          icon: "success",
          duration: 1500
        });
        setTimeout(() => {
          common_vendor.index.navigateBack({
            delta: 1
          });
        }, 1500);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/publicForum/index.vue:136", "发布失败:", error);
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "发布失败，请重试",
          icon: "error",
          duration: 2e3
        });
      }
    };
    common_vendor.onLoad(() => {
    });
    return (_ctx, _cache) => {
      return {
        a: titleStr.value,
        b: common_vendor.o(($event) => titleStr.value = $event.detail.value),
        c: common_vendor.t(titleStr.value.length),
        d: contentStr.value,
        e: common_vendor.o(($event) => contentStr.value = $event.detail.value),
        f: common_vendor.t(contentStr.value.length),
        g: !canPublish.value ? 1 : "",
        h: common_vendor.o(handleSubmit)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-3519c559"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/publicForum/index.js.map
