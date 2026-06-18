<template>
  <div class="practiceText">
    <el-alert
      title="点击`开始考试`后将自动进入考试，请诚信考试！"
      type="error"
    />
    <el-card class="box-card">
      <!-- <div class="text item">
        <p>考试名称：</p>
        <span>统一考试</span>
      </div> -->
      <div v-for="(val, index) in infoData" :key="index" class="text item">
        <p>{{ val.title }}</p>
        <span>{{ val.content }}</span>
      </div>
    </el-card>
    <div
      v-if="role != 2 && role != 3"
      style="
        display: flex;
        align-items: center;
        margin: 24px 0 0 10px;
        width: 488px;
      "
    >
      <p>及格分数：</p>
      <el-input
        v-model="passScore"
        style="width: 120px; margin: 0 8px 0 10px"
        placeholder="请输入及格分数"
      />
      分
    </div>
    <div
      v-if="role != 2 && role != 3"
      style="
        display: flex;
        align-items: center;
        margin: 24px 0 0 10px;
        width: 488px;
      "
    >
      <p>允许考试次数:</p>
      <el-input-number
        v-model="allowNum"
        :min="1"
        :step="1"
        style="margin-left: 8px"
      />
    </div>
    <div
      style="
        display: flex;
        align-items: center;
        margin: 24px 0 0 10px;
        width: 488px;
      "
      v-if="role != 2 && role != 3"
    >
      <p>考试时间：</p>
      <el-date-picker
        v-model="dateTime"
        type="datetimerange"
        range-separator="到"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        style="height: 40px; margin-left: 8px"
      />
    </div>
    <el-button
      type="primary"
      :icon="CaretRight"
      @click="goEaxm"
      :loading="isSubmitting"
      :disabled="isSubmitting"
    >
      {{ isSubmitting ? "处理中..." : "开始考试" }}
    </el-button>
    <!-- <el-button @click="returnFun" style="width: 80px; margin-left: 16px"
      >返回</el-button
    > -->
  </div>
</template>
    
  <script setup>
import { onMounted, reactive, ref } from "vue";
import { CaretRight } from "@element-plus/icons-vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import {
  createExamPaperApi,
  setExamTime,
  getExamTime,
} from "@/api/unifiedTextApi.js";
import dayjs from "dayjs";
import { store } from "@/store/index.js"; // 引入 Pinia store

const router = useRouter();
const route = useRoute();
const $Store = store(); // 实例化 store

const examInfo = ref({});
const passScore = ref(80);
const allowNum = ref(1);

const infoData = reactive([
  { title: "考试时长:", content: "60分钟" },
  { title: "试卷总分:", content: "100分" },
  { title: "及格分数:", content: "80分" },
  { title: "考试类型:", content: "完全公开" },
]);

const dateTime = ref("");
let role = ref("");

// ✅ 防重复提交标志
const isSubmitting = ref(false);

// ✅ 用于防止重复请求的标记
let lastExamRequestTime = 0;
const EXAM_REQUEST_COOLDOWN = 1000; // 1秒内不允许重复请求

const goEaxm = async () => {
  try {
    // ✅ 防重复提交检查 1: 如果正在提交，直接返回
    if (isSubmitting.value) {
      ElMessage({
        message: "请求处理中，请稍候...",
        type: "warning",
      });
      return;
    }

    // ✅ 防重复提交检查 2: 冷却时间检查（防止快速多次点击）
    const now = Date.now();
    if (now - lastExamRequestTime < EXAM_REQUEST_COOLDOWN) {
      ElMessage({
        message: "请稍候，系统正在处理...",
        type: "warning",
      });
      return;
    }
    lastExamRequestTime = now;

    // 标记正在提交
    isSubmitting.value = true;

    if (role.value == 2 || role.value == 3) {
      const res = await getExamTime();
      const now = new Date();
      let startTime = new Date(res.data.startTime);
      let endTime = new Date(res.data.endTime);

      if (now >= startTime && now <= endTime) {
        // 计算距离考试结束的实际剩余秒数
        const remainingSeconds = Math.floor(
          (endTime.getTime() - now.getTime()) / 1000
        );

        // 如果剩余时间不足1小时，就用实际剩余时间；否则限制为1小时
        const countdownTime = Math.min(remainingSeconds, 3600);

        if (countdownTime <= 0) {
          ElMessage({
            message: "考试时间已结束！",
            type: "warning",
          });
          isSubmitting.value = false;
          return;
        }

        localStorage.setItem("times", countdownTime);
        const res = await createExamPaperApi({ passScore: 80 });
        if (res.code == 200) {
          ElMessage({
            message:
              "即将进入考试页面，请在开始前做好准备。进入考试后，请勿随意离开此页面以免自动交卷。祝您考试顺利！",
            type: "warning",
          });
          // 将试卷数据存入 Pinia Store，而不是通过 URL
          $Store.examPaperData = res.data;

          // ✅ 先重置提交状态，避免 finally 块的延迟干扰
          isSubmitting.value = false;

          // ✅ 使用全局安全导航方法
          console.log("🔄 尝试导航到考试页面...");

          // 直接使用多种导航方法尝试
          try {
            // 方法1: 使用路由名称
            await router.push({
              path: "/textPaper",
              query: {
                startTime: new Date().toISOString(),
                type: 1,
              },
            });
            // 导航成功
            console.log("✅ 使用路由名称导航成功");
          } catch (err) {
            console.error("❌ 路由名称导航失败，尝试路径导航:", err);

            try {
              // 方法2: 使用路径导航
              await router.push({
                path: "/textPaper",
                query: {
                  startTime: new Date().toISOString(),
                  type: 1,
                },
              });
              console.log("✅ 使用路径导航成功");
            } catch (err2) {
              console.error("❌ 路径导航也失败，尝试直接修改URL:", err2);

              // 最后的备用方案 - 直接修改URL
              try {
                const queryString = `startTime=${encodeURIComponent(
                  new Date().toISOString()
                )}&type=1`;
                window.location.href = `${window.location.origin}${window.location.pathname}#/textPaper?${queryString}`;
                console.log("✅ 使用直接URL修改");
              } catch (err3) {
                console.error("❌ 所有导航方法都失败:", err3);
                ElMessage({
                  message: "页面跳转失败，请刷新页面后重试",
                  type: "error",
                  duration: 5000,
                });
                isSubmitting.value = false;
              }
            }
          }

          // 成功导航后返回，不让 finally 块干扰
          return;
        } else if (
          res.code == 400 &&
          res.msg &&
          res.msg.includes("已经考试过了")
        ) {
          // ✅ 特殊处理重复考试错误
          console.warn("⚠️ 后端返回：已经考试过了", {
            msg: res.msg,
            timestamp: new Date().toISOString(),
            userId: localStorage.getItem("userInfo")
              ? JSON.parse(localStorage.getItem("userInfo")).id
              : "unknown",
          });

          ElMessage({
            message: res.msg,
            type: "warning",
            duration: 5000,
          });
        } else {
          ElMessage({
            message: res.msg || "创建试卷失败，请重试",
            type: "warning",
          });
        }
      } else {
        ElMessage({
          message: "不在考试时间段内不能参加考试！",
          type: "warning",
        });
      }
    } else {
      // 创建Date对象
      if (dateTime.value) {
        const startTime = dayjs(new Date(dateTime.value[0])).format(
          "YYYY/MM/DD HH:mm:ss"
        );
        const endTime = dayjs(new Date(dateTime.value[1])).format(
          "YYYY/MM/DD HH:mm:ss"
        );

        const res = await setExamTime({
          allowNum: allowNum.value,
          startTime,
          endTime,
          passScore: passScore.value,
        });
        if (res.code == 200) {
          ElMessage({
            message: "设置考试时间成功！",
            type: "success",
          });
        }
      } else {
        ElMessage({
          message: "请先设置考试时间",
          type: "warning",
        });
      }
    }
  } finally {
    // ✅ 只在非成功路由跳转的情况下才需要重置
    // 成功的情况已经在路由跳转前重置了
    if (isSubmitting.value) {
      // 延迟一点重置，避免 UI 闪烁
      setTimeout(() => {
        isSubmitting.value = false;
      }, 200);
    }
  }
};

const returnFun = () => {
  router.push("/onlineExam");
};

onMounted(() => {
  role.value = localStorage.getItem("role");

  // ✅ 清理旧数据 - 这是解决"已经考试过了"错误的关键
  // 原因：如果前一个用户的考试数据没有清除，新用户进来时
  // 后端会认为这是同一个用户重复参考同一考试
  console.log("🧹 清理旧的考试数据...");
  localStorage.removeItem("times");
  localStorage.removeItem("examPaperData");
  sessionStorage.clear();
  $Store.examPaperData = null;

  // 试卷信息
  // examInfo.value = JSON.parse(route.query.data);
});
</script>
    
  <style lang="scss" scoped>
.item {
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  p {
    font-weight: bold;
    margin-right: 10px;
    color: #555;
    font-size: 18px;
  }
}

.title {
  font-size: 20px;
  font-weight: bold;
  margin: 0 0 6px 8px;
}

.el-card {
  padding: 14px;
}
.el-alert {
  margin: 16px 0 20px;
}
.el-button {
  margin: 24px 0 0 10px;
  height: 44px;
  width: 120px;
}
</style>
