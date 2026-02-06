"use strict";
const common_vendor = require("../common/vendor.js");
const config_config = require("../config/config.js");
const env = "dev";
const baseUrl = config_config.config[env].baseUrl;
const request = (options2) => {
  return new Promise((resolve, reject) => {
    let url = options2.url;
    if (!url.startsWith("http")) {
      url = baseUrl + url;
    }
    common_vendor.index.request({
      url,
      method: options2.method || "GET",
      data: options2.data || {},
      header: {
        "Content-Type": "application/json",
        ...options2.headers
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(new Error(`请求失败: ${res.statusCode}`));
        }
      },
      fail: (error) => {
        reject(error);
      }
    });
  });
};
const get = (url, data = {}, options2 = {}) => {
  return request({
    url,
    method: "GET",
    data,
    ...options2
  });
};
const post = (url, data = {}, options2 = {}) => {
  return request({
    url,
    method: "POST",
    data,
    ...options2
  });
};
exports.get = get;
exports.post = post;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/request.js.map
