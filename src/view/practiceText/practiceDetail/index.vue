<template>
  <div class="practiceDetail">
    <div class="title">{{ rowData.examName }}</div>
    <div class="info">
      <div class="name">考生姓名：{{ rowData.name }}</div>
      <div class="name">考试用时：{{ rowData.examTime }}分钟</div>
      <div class="name">考试得分：{{ rowData.score }}分</div>
    </div>
    <div class="analysis">
      <div class="items">
        <div class="item" v-for="(item, index) in tableData" :key="index">
          <div class="itemTlt">
            {{ index + 1 }}.{{ item.title }}
            <span style="color: #37db85" v-if="item.isScore"
              >（得分：{{ item.isScore }}分）</span
            >
            <span style="color: #ff3838" v-else
              >（得分：{{ item.isScore }}分）</span
            >
          </div>
          <div class="options">
            <div
              class="option"
              :class="
                item.answer === 0 ||
                item.answer === '0' ||
                item.answer === 'A' ||
                item.answer.includes('A')
                  ? 'active'
                  : ''
              "
            >
              <div class="ciecle"></div>
              <p>A.{{ item.optionA == null ? "正确" : item.optionA }}</p>
            </div>
            <div
              class="option"
              :class="
                item.answer == 1 ||
                item.answer == 'B' ||
                item.answer.includes('B')
                  ? 'active'
                  : ''
              "
            >
              <div class="ciecle"></div>
              <p>B.{{ item.optionB == null ? "错误" : item.optionB }}</p>
            </div>
            <div
              class="option"
              v-if="item.subjectType"
              :class="
                item.answer == 'C' || item.answer.includes('C') ? 'active' : ''
              "
            >
              <div class="ciecle"></div>
              <p>C.{{ item.optionC }}</p>
            </div>
            <div
              class="option"
              v-if="item.subjectType"
              :class="
                item.answer == 'D' || item.answer.includes('D') ? 'active' : ''
              "
            >
              <div class="ciecle"></div>
              <p>D.{{ item.optionD }}</p>
            </div>
            <div
              class="option"
              v-if="item.optionE"
              :class="
                item.answer == 'E' || item.answer.includes('E') ? 'active' : ''
              "
            >
              <div class="ciecle"></div>
              <p>E.{{ item.optionE }}</p>
            </div>
          </div>
          <!-- 判断 -->
          <div class="result" v-if="item.subjectType === 0">
            <div class="rightAns">
              正确答案：{{ item.judgeTrue == "A" ? "正确" : "错误" }}
            </div>
            <div
              class="select"
              :class="
                item.judgeTrue != item.answer || item.answer === ''
                  ? 'error'
                  : ''
              "
            >
              答题结果：{{
                item.answer === "A"
                  ? "正确"
                  : item.answer === ""
                  ? "未答"
                  : "错误"
              }}
            </div>
          </div>
          <!-- 单选 -->
          <div class="result" v-if="item.subjectType === 1">
            <div class="rightAns">正确答案：{{ item.optionOnlyTrue }}</div>
            <div
              class="select"
              :class="item.optionOnlyTrue == item.answer ? '' : 'error'"
            >
              答题结果：{{ item.answer === "" ? "未答" : item.answer }}
            </div>
          </div>
          <!-- 多选 -->
          <div class="result" v-if="item.subjectType == 2">
            <div class="rightAns">正确答案：{{ item.optionMoreTrue }}</div>
            <div
              class="select"
              :class="item.optionMoreTrue == item.answer ? '' : 'error'"
            >
              答题结果：{{ item.answer === "" ? "未答" : item.answer }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <img src="@/assets/images/backBtn.png" class="backBtn" @click="returnFun" />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getHistoryDatail } from "@/api/practiceTextApi.js";
import { getExamHistoryDetaail } from "@/api/unifiedTextApi.js";
import { getRole } from "@/utils/role.js";
import { store } from "@/store/index.js"; // 引入 Pinia store

const route = useRoute();
const router = useRouter();
const $Store = store(); // 实例化 store

const rowData = ref([]);
const tableData = ref([]);

const getData = async () => {
  const res = ref({});
  console.log(rowData.value, "rowData.value");

  if (rowData.value.examType == 0) {
    res.value = await getExamHistoryDetaail({
      answerId: rowData.value.answerId,
    });
  } else if (rowData.value.type == 2) {
    res.value = await getHistoryDatail({ answerId: rowData.value.answerId });
  }

  if (res.value.code == 200) {
    tableData.value = res.value.data.map((item, index) => {
      item.isScore = 0;
      // 单选
      if (item.subjectType == 1) {
        if (item.answer == "0") item.answer = "A";
        else if (item.answer == "1") item.answer = "B";
        else if (item.answer == "2") item.answer = "C";
        else if (item.answer == "3") item.answer = "D";
      }
      if (
        item.judgeTrue === item.answer ||
        item.answer == item.optionOnlyTrue
      ) {
        item.isScore = 1;
      }
      if (item.subjectType == 2 && item.answer == item.optionMoreTrue) {
        item.isScore = 1;
      }
      return item;
    });
    if (tableData.value.length == 81) tableData.value.pop();
  }
};

const returnFun = () => {
  if (rowData.value.examType == 0 && getRole() == 2) {
    router.push("/myGrade");
  } else {
    router.push("/practiceText");
  }
  if (getRole() == 1) {
    router.push("/detailScore");
  }
};

onMounted(() => {
  // 从 Pinia Store 获取数据，优先级从高到低

  // 1. 检查 practiceDetailData（从 eaxmDetail 点击"查看试卷详情"来）
  if ($Store.practiceDetailData) {
    rowData.value = $Store.practiceDetailData;
    $Store.practiceDetailData = null;
  }
  // 2. 检查 examDetailData（从考试页面交卷来）
  else if ($Store.examDetailData) {
    rowData.value = $Store.examDetailData;
    $Store.examDetailData = null;
  }
  // 3. 如果从其他地方来（如 myGrade 或 scoreManagement），需要检查这些数据
  else if ($Store.editRowData) {
    rowData.value = $Store.editRowData;
    $Store.editRowData = null;
  }
  // 4. 最后尝试从旧的 URL query 方式获取（向后兼容）
  else if (route.query.row) {
    rowData.value = JSON.parse(route.query.row);
  }
  // 5. 如果都没有数据，则无法继续
  else {
    // router.push({ name: "myGrade" });
    router.push("/myGrade");
    return;
  }

  getData();
});
</script>

<style lang="scss" scoped>
.practiceDetail {
  .backBtn {
    position: fixed;
    right: 80px;
    bottom: 42px;
    width: 50px;
    height: 50px;
    cursor: pointer;
  }
  .title {
    font-size: 30px;
    font-weight: bold;
    text-align: center;
    margin: 10px 0 32px 0;
    letter-spacing: 1px;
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
      .itemTlt {
        font-size: 18px;
      }
    }
    .options {
      margin-top: 18px;
      .option {
        display: flex;
        align-items: center;
        margin-bottom: 18px;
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

      .select {
        color: #37db85;
      }
      .error {
        color: #ff3838;
      }
    }
  }
}
</style>