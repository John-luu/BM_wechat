"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
if (!Math) {
  (ToggleArea + HeadTip + Area)();
}
const Area = () => "../../components/area.js";
const HeadTip = () => "../../components/headTip.js";
const ToggleArea = () => "../../components/toggleArea.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const areaRows = common_vendor.ref(null);
    const seatRows = common_vendor.ref(null);
    const seatCurIndex = common_vendor.ref(0);
    const seatName = common_vendor.ref("请选择座位");
    const score = common_vendor.ref(100);
    const selectedDateIndex = common_vendor.ref(0);
    const selectedTimeIndex = common_vendor.ref(-1);
    const selectedStartTime = common_vendor.ref(null);
    const selectedEndTime = common_vendor.ref(null);
    const room = common_vendor.ref(null);
    const toggleArea = common_vendor.ref(null);
    const dateOptions = common_vendor.computed(() => {
      const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
      const options = [];
      for (let i = 0; i < 7; i++) {
        const date = /* @__PURE__ */ new Date();
        date.setDate(date.getDate() + i);
        options.push({
          date,
          week: days[date.getDay()],
          day: date.getDate(),
          month: date.getMonth() + 1,
          fullDate: date.toISOString().split("T")[0]
        });
      }
      return options;
    });
    const timeSlots = common_vendor.computed(() => {
      const slots = [];
      const startHour = 8;
      const endHour = 22;
      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute of [0, 30]) {
          const timeValue = hour * 60 + minute;
          const hourStr = hour.toString().padStart(2, "0");
          const minuteStr = minute === 0 ? "00" : "30";
          slots.push({
            label: `${hourStr}:${minuteStr}`,
            value: timeValue
          });
        }
      }
      return slots;
    });
    const canReserve = common_vendor.computed(() => {
      return seatName.value !== "请选择座位" && selectedStartTime.value !== null && selectedEndTime.value !== null && selectedEndTime.value > selectedStartTime.value;
    });
    const isTimeAvailable = (timeValue) => {
      const now = /* @__PURE__ */ new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      if (selectedDateIndex.value === 0) {
        return timeValue > currentMinutes + 30;
      }
      return true;
    };
    const selectDate = (index) => {
      selectedDateIndex.value = index;
      selectedTimeIndex.value = -1;
      selectedStartTime.value = null;
      selectedEndTime.value = null;
    };
    const selectTime = (index) => {
      if (!isTimeAvailable(timeSlots.value[index].value))
        return;
      selectedTimeIndex.value = index;
      const selectedTime = timeSlots.value[index].value;
      selectedStartTime.value = selectedTime;
      selectedEndTime.value = selectedTime + 60;
      if (selectedEndTime.value > 22 * 60) {
        selectedEndTime.value = 22 * 60;
      }
    };
    const formatTime = (minutes) => {
      const hour = Math.floor(minutes / 60);
      const minute = minutes % 60;
      return `${hour.toString().padStart(2, "0")}:${minute === 0 ? "00" : "30"}`;
    };
    common_vendor.onLoad(() => {
      utils_request.get("/public/getArea").then((res) => {
        areaRows.value = res.rows || [];
        setTimeout(() => {
          getSeatRows();
        }, 100);
      });
      getUserScore();
      togglePage();
    });
    common_vendor.onShow(() => {
      togglePage();
    });
    const getUserScore = async () => {
      try {
        const userInfo = getUser();
        if (userInfo == null ? void 0 : userInfo.uid) {
          const res = await utils_request.post("/user/getScore", { uid: userInfo.uid });
          if (res.score !== void 0) {
            score.value = res.score;
          }
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/reservation/index.vue:253", "获取信用分失败:", error);
      }
    };
    const getUser = () => {
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        return userInfo || {};
      } catch (e) {
        return {};
      }
    };
    const submit = async () => {
      if (!canReserve.value) {
        common_vendor.index.showToast({
          title: seatName.value === "请选择座位" ? "请选择座位" : "请选择预约时间",
          icon: "none"
        });
        return;
      }
      const now = /* @__PURE__ */ new Date();
      if (now.getHours() >= 22) {
        common_vendor.index.showToast({
          title: "22点之后无法预约",
          icon: "none"
        });
        return;
      }
      if (selectedStartTime.value === selectedEndTime.value) {
        common_vendor.index.showToast({
          title: "请选择有效的时间段",
          icon: "none"
        });
        return;
      }
      const userInfo = getUser();
      if (!(userInfo == null ? void 0 : userInfo.uid)) {
        common_vendor.index.showToast({
          title: "请先登录",
          icon: "none"
        });
        return;
      }
      if (!seatRows.value || !seatRows.value[seatCurIndex.value]) {
        common_vendor.index.showToast({
          title: "座位信息无效",
          icon: "none"
        });
        return;
      }
      const selectedDate = dateOptions.value[selectedDateIndex.value];
      const startDate = new Date(selectedDate.date);
      startDate.setHours(Math.floor(selectedStartTime.value / 60));
      startDate.setMinutes(selectedStartTime.value % 60);
      const endDate = new Date(selectedDate.date);
      endDate.setHours(Math.floor(selectedEndTime.value / 60));
      endDate.setMinutes(selectedEndTime.value % 60);
      const reservationData = {
        startTime: startDate.getTime(),
        endTime: endDate.getTime(),
        uid: userInfo.uid,
        sid: seatRows.value[seatCurIndex.value].sid
      };
      common_vendor.index.showLoading({ title: "预约中...", mask: true });
      try {
        const res = await utils_request.post("/user/addReservation", reservationData);
        common_vendor.index.hideLoading();
        if (res.code === 200) {
          common_vendor.index.showToast({
            title: "预约成功",
            icon: "success",
            duration: 1500
          });
          setTimeout(() => {
            togglePage();
          }, 1500);
        } else {
          common_vendor.index.showToast({
            title: res.message || "预约失败，当前已有预约",
            icon: "error"
          });
        }
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "预约失败，请重试",
          icon: "error"
        });
      }
    };
    const togglePage = async () => {
      try {
        const userInfo = getUser();
        if (!(userInfo == null ? void 0 : userInfo.uid))
          return;
        const res = await utils_request.post("/user/getReservationByUid", { uid: userInfo.uid });
        if (res.rows && res.rows.length > 0) {
          res.rows.forEach((item) => {
            common_vendor.index.setStorageSync("reservation", JSON.stringify(item));
            if (item.state === 0 || item.state === 3) {
              common_vendor.index.redirectTo({
                url: "/pages/seat/signed"
              });
            }
            if (item.state === 1) {
              common_vendor.index.redirectTo({
                url: "/pages/seat/using"
              });
            }
          });
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/reservation/index.vue:392", "检查预约状态失败:", error);
      }
    };
    const clickPop = () => {
      var _a, _b;
      if (!toggleArea.value || !seatRows.value[seatCurIndex.value])
        return;
      const area = (_b = (_a = toggleArea.value).getArea) == null ? void 0 : _b.call(_a);
      const seat = seatRows.value[seatCurIndex.value];
      if (area && seat) {
        seatName.value = area.subName + seat.row + seat.column;
      }
    };
    const getSeatRows = async () => {
      var _a, _b;
      if (!toggleArea.value)
        return;
      const area = (_b = (_a = toggleArea.value).getArea) == null ? void 0 : _b.call(_a);
      if (!(area == null ? void 0 : area.aid))
        return;
      try {
        const res = await utils_request.post("/public/getAreaSeats", { area: area.aid });
        seatRows.value = res.rows || [];
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/reservation/index.vue:419", "获取座位失败:", error);
        seatRows.value = [];
      }
    };
    const seatClick = (index) => {
      var _a, _b;
      if (!seatRows.value || !seatRows.value[index])
        return;
      const seat = seatRows.value[index];
      if (seat.type === 1 || seat.state === 1 || seat.state === 2) {
        seat.show = false;
        return;
      }
      seatCurIndex.value = index;
      const area = (_b = (_a = toggleArea.value) == null ? void 0 : _a.getArea) == null ? void 0 : _b.call(_a);
      if (area) {
        seatName.value = area.subName + seat.row + seat.column;
      }
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(score.value),
        b: areaRows.value
      }, areaRows.value ? {
        c: common_vendor.sr(toggleArea, "08a93a45-0", {
          "k": "toggleArea"
        }),
        d: common_vendor.o(getSeatRows),
        e: common_vendor.p({
          ["area-rows"]: areaRows.value
        })
      } : {}, {
        f: seatRows.value
      }, seatRows.value ? {
        g: common_vendor.o(clickPop),
        h: common_vendor.sr(room, "08a93a45-2", {
          "k": "room"
        }),
        i: common_vendor.o(seatClick),
        j: common_vendor.p({
          ["seat-rows"]: seatRows.value
        })
      } : {}, {
        k: common_vendor.t(seatName.value),
        l: seatName.value === "请选择座位" ? 1 : "",
        m: common_vendor.f(dateOptions.value, (date, index, i0) => {
          return {
            a: common_vendor.t(date.week),
            b: common_vendor.t(date.day),
            c: common_vendor.t(date.month),
            d: index,
            e: selectedDateIndex.value === index ? 1 : "",
            f: common_vendor.o(($event) => selectDate(index), index)
          };
        }),
        n: common_vendor.f(timeSlots.value, (time, index, i0) => {
          return common_vendor.e({
            a: common_vendor.t(time.label),
            b: !isTimeAvailable(time.value)
          }, !isTimeAvailable(time.value) ? {} : {}, {
            c: index,
            d: selectedTimeIndex.value === index ? 1 : "",
            e: !isTimeAvailable(time.value) ? 1 : "",
            f: common_vendor.o(($event) => selectTime(index), index)
          });
        }),
        o: selectedStartTime.value && selectedEndTime.value
      }, selectedStartTime.value && selectedEndTime.value ? {
        p: common_vendor.t(formatTime(selectedStartTime.value)),
        q: common_vendor.t(formatTime(selectedEndTime.value))
      } : {}, {
        r: !canReserve.value ? 1 : "",
        s: common_vendor.o(submit)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-08a93a45"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/reservation/index.js.map
