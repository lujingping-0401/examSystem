<template>
  <div class="examDetail">
    <div class="title">{{ examName }}</div>
    <div class="date">{{ infoData.newTime }}</div>
    <div class="score">{{ infoData.score }}分</div>
    <div class="text">
      <div class="left">
        <p>100分</p>
        <p>试卷满分</p>
      </div>
      <div class="line"></div>
      <div class="right">
        <p>{{ takeTime }}分钟</p>
        <p>答题用时</p>
      </div>
    </div>
    <el-button type="warning" v-if="type == 1" @click="uniGradeFun"
      >查看统考成绩</el-button
    >
    <el-button type="warning" v-else-if="type == 2" @click="mockGradeFun"
      >查看试卷详情</el-button
    >
  </div>
</template>
    
<script setup>
import { useRoute, useRouter } from "vue-router";
import { ref, reactive, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { store } from "@/store/index.js";
import { getHistory } from "@/api/practiceTextApi.js";
import { getExamHistory } from "@/api/unifiedTextApi.js";

const $Store = store();
const { activePath } = storeToRefs($Store);

const route = useRoute();
const router = useRouter();

let type = ref("");
let examName = ref("");
let userInfo = ref(JSON.parse(localStorage.getItem("userInfo")));

let takeTime = ref(0);
takeTime.value = Math.floor((3600 - localStorage.getItem("times")) / 60);

// 从 Pinia store 获取数据
let infoData = reactive($Store.examDetailData || {});

// 如果没有从 store 获取到数据，尝试从 route.query 获取（兼容旧方式）
if (!infoData || Object.keys(infoData).length === 0) {
  if (route.query.info) {
    infoData = reactive(JSON.parse(route.query.info));
  }
}

const mockGradeFun = async () => {
  // 将数据存入 Pinia Store
  $Store.practiceDetailData = infoData;
  router.push("/practiceDetail");
};

const uniGradeFun = () => {
  router.push("/myGrade");
  activePath.value = "myGrade";
};

onMounted(async () => {
  // 从 Pinia store 获取类型和名称
  if (infoData && infoData.type) {
    type.value = infoData.type;
  } else if (route.query.info) {
    type.value = JSON.parse(route.query.info).type;
  }

  if (infoData && infoData.examName) {
    examName.value = infoData.examName;
  } else if (route.query.info) {
    examName.value = JSON.parse(route.query.info).examName;
  }

  // 页面加载后清除 store 中的数据，防止意外使用
  // $Store.examDetailData = null;
});
</script>
    
<style lang="scss" scoped>
.examDetail {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 28px;
  /* 设置渐变背景 */
  background: linear-gradient(to bottom, #0096ff, #00ccff);
  /* 为了更好地展示渐变效果，这里还设置了其他样式 */
  width: 100%; /* 宽度 */
  height: 636px; /* 高度 */
  color: #fff;
  padding-top: 80px;

  .title {
    font-size: 28px;
    letter-spacing: 1px;
    margin: 30px 0 6px;
  }
  .date {
    margin: 4px 0 28px;
    font-size: 14px;
  }
  .score {
    font-size: 50px;
    margin: 10px 0;
  }
  .text {
    width: 400px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 60px;
    .line {
      width: 1px;
      height: 34px;
      background-color: #fff;
    }
    .left,
    .right {
      text-align: center;
      height: 50px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
    }
  }
  .info {
    display: flex;
    justify-content: space-between;
    width: 80%;
    margin-left: 10%;
    position: relative;
    .infoBtn {
      position: absolute;
      top: -60px;
      right: -50px;
      width: 68px;
    }
  }
  .analysis {
    width: 100%;
    flex: 1;
    overflow-y: auto;
    box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.25);
    margin-top: 20px;
    padding: 26px 20px;
    .item {
      border-bottom: 1px solid #eee;
      padding-bottom: 10px;
      margin-bottom: 32px;
    }
    .options {
      margin-top: 14px;
      .option {
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        .ciecle {
          width: 14px;
          height: 14px;
          border: 1px solid #ccc;
          border-radius: 50%;
          margin-right: 8px;
        }
      }
      .active .ciecle {
        background-color: #1890ff;
        border: none;
      }
      .active p {
        color: #1890ff;
      }
    }
    .result {
      display: flex;
      justify-content: space-between;
      padding-right: 4%;
      margin-top: 20px;
      .rightAns,
      .select {
        color: #37db85;
      }
      .error {
        color: #ff3838;
      }
    }
  }
}
.el-button {
  background-color: #0083ff;
  border: none;
  width: 178px;
  height: 45px;
  margin-top: 126px;
  border-radius: 20px;
}
</style>