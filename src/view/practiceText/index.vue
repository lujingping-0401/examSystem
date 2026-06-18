<template>
  <div class="practiceText">
    <el-alert
      title="点击`开始考试`后将自动进入考试，请诚信考试！"
      type="error"
    />
    <div class="title">模拟考试</div>
    <el-card class="box-card">
      <div v-for="(val, index) in infoData" :key="index" class="text item">
        <p>{{ val.title }}</p>
        <span>{{ val.content }}</span>
      </div>
    </el-card>
    <el-button type="primary" :icon="CaretRight" @click="goEaxm"
      >开始模拟考试</el-button
    >
    <!-- <el-button @click="returnFun" style="width: 80px; margin-left: 16px"
      >返回</el-button
    > -->
  </div>
</template>
    
<script setup>
import { onMounted, reactive } from "vue";
import { CaretRight } from "@element-plus/icons-vue";
import { useRouter, useRoute } from "vue-router";
import { createMockMockPaper } from "@/api/practiceTextApi.js";
import { ElMessage } from "element-plus";
import { store } from "@/store/index.js"; // 引入 Pinia store

const router = useRouter();
const route = useRoute();
const $Store = store(); // 实例化 store

const infoData = reactive([
  { title: "考试时长:", content: "60分钟" },
  { title: "试卷总分:", content: "100分" },
  { title: "及格分数:", content: "80分" },
  { title: "考试类型:", content: "完全公开" },
  {
    // title: "全真模拟:",
    content: "模拟考试流程，给考试最贴切实际的考试体验。",
  },
]);

const goEaxm = async () => {
  const res = await createMockMockPaper();
  if (res.code == 200) {
    // 使用 Pinia Store 传递试卷数据
    $Store.examPaperData = res.data;
    
    // 模拟考试倒计时固定为 1 小时（3600秒）
    localStorage.setItem("times", 3600);
    
    router.push({
      path: "/textPaper",
      query: {
        startTime: new Date().toISOString(),
        type: 2,
      },
    });
  } else {
    ElMessage({
      message: "生成试卷失败！",
      type: "warning",
    });
  }
};

const returnFun = () => {
  router.push("/practiceText");
};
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
  margin-top: 12px;
}
.el-alert {
  margin: 6px 0 16px;
}
.el-button {
  margin: 24px 0 0 10px;
  height: 44px;
  width: 120px;
}
</style>