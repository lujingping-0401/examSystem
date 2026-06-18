<template>
  <div class="randomExercise" v-loading.fullscreen.lock="fullscreenLoading">
    <div class="title">考试日常随机练习</div>
    <div class="content">
      <div class="items">
        <div class="item">
          <div class="itemTlt">
            {{ num + 1 }}.{{ subjectInfo.title }}({{
              subjectInfo.subjectType === 0
                ? "判断题"
                : subjectInfo.subjectType === 1
                ? "单选题"
                : subjectInfo.subjectType === 2
                ? "多选题"
                : ""
            }})
          </div>
          <el-radio-group
            v-model="checkIndex"
            @change="changeValue"
            v-if="subjectInfo.subjectType != 2"
          >
            <el-radio label="0" size="large">
              {{
                subjectInfo.subjectType ? subjectInfo.optionA : "A、正确"
              }}</el-radio
            >
            <el-radio label="1" size="large">{{
              subjectInfo.subjectType ? subjectInfo.optionB : "B、错误"
            }}</el-radio>
            <el-radio label="2" size="large" v-if="subjectInfo.subjectType">{{
              subjectInfo.optionC
            }}</el-radio>
            <el-radio label="3" size="large" v-if="subjectInfo.subjectType">{{
              subjectInfo.optionD
            }}</el-radio>
          </el-radio-group>
          <div v-else>
            <el-checkbox
              v-model="checkedMulArr[0]"
              :label="subjectInfo.optionA"
            />
            <el-checkbox
              v-model="checkedMulArr[1]"
              :label="subjectInfo.optionB"
            />
            <el-checkbox
              v-model="checkedMulArr[2]"
              :label="subjectInfo.optionC"
            />
            <el-checkbox
              v-model="checkedMulArr[3]"
              :label="subjectInfo.optionD"
            />
            <el-checkbox
              v-model="checkedMulArr[4]"
              :label="subjectInfo.optionE"
              v-if="subjectInfo.optionE"
            />
          </div>
          <div class="answer">
            <p v-if="subjectInfo.subjectType === 0">
              正确答案：{{ subjectInfo.judgeTrue }}
            </p>
            <p v-if="subjectInfo.subjectType === 1">
              正确答案：{{ subjectInfo.optionOnlyTrue }}
            </p>
            <p v-if="subjectInfo.subjectType === 2">
              正确答案：{{ subjectInfo.optionMoreTrue }}
            </p>
          </div>
        </div>
        <!-- 切换题目 -->
        <div class="switchover">
          <!-- <el-button type="primary" :icon="Back" @click="lastFun" v-if="num"
            >上一题</el-button
          > -->
          <el-button
            type="warning"
            :icon="Right"
            @click="nextFun"
            style="background-color: #ffba00"
            >下一题</el-button
          >
        </div>
      </div>
      <div class="static">
        <div class="right">
          <img src="@/assets/images/right.png" alt="" />
          <p style="margin-right: 16px; color: #12ba6b">{{ rightNum }}</p>
          <img src="@/assets/images/error.png" alt="" />
          <span style="color: #fb4c56">{{ errorNum }}</span>
        </div>
        <div class="left">
          <img src="@/assets/images/static.png" alt="" />
          <p>
            <span style="font-weight: bold">{{ num + 1 }}</span
            >/{{ subjectData.length }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue";
import { getRemainderSubjectList } from "@/api/dailyPracticeApi.js";
import { getSubjectList } from "@/api/commonApi.js";
import { Back, Right } from "@element-plus/icons-vue";

const checkIndex = ref("");
let checkAnswer = ref("");
const radioValue = ref("");

// 数据
let subjectData = reactive([]);
// 第几题
let num = ref(0);
// 答题信息
let subjectInfo = ref({});
// 多选是否选择数组
let checkedMulArr = ref([false, false, false, false, false]);
// 状态
let checkStatus = ref(0);
// 正确题目数量
let rightNum = ref(0);
// 错误题目数量
let errorNum = ref(0);
let fullscreenLoading = ref(true);

const changeValue = (value) => {
  radioValue.value = value;
};
const nextFun = async () => {
  let answerNode = document.querySelector(".answer p");
  if (checkStatus.value === 0) {
    // 显示答案
    // 将判断和单选的答案ABC转为012格式
    let trueAnswer = ref(false);
    if (subjectInfo.value != 2) {
      if (
        subjectInfo.value.judgeTrue == "A" ||
        subjectInfo.value.optionOnlyTrue == "A"
      )
        trueAnswer.value = "0";
      else if (
        subjectInfo.value.judgeTrue == "B" ||
        subjectInfo.value.optionOnlyTrue == "B"
      )
        trueAnswer.value = "1";
      else if (
        subjectInfo.value.judgeTrue == "C" ||
        subjectInfo.value.optionOnlyTrue == "C"
      )
        trueAnswer.value = "2";
      else if (
        subjectInfo.value.judgeTrue == "D" ||
        subjectInfo.value.optionOnlyTrue == "D"
      )
        trueAnswer.value = "3";
    }
    // 多选
    let groopTrue = ref("");
    if (checkIndex.value == "") {
      let check = ["A", "B", "C", "D", "E"];
      checkedMulArr.value.forEach((item, index) => {
        if (item) groopTrue.value = groopTrue.value + check[index];
      });

      if (groopTrue.value == subjectInfo.value.optionMoreTrue.trim()) {
        answerNode.classList = "right";
        rightNum.value++;
      } else {
        answerNode.classList = "error";
        errorNum.value++;
      }
    } else {
      // 判断和单选
      if (checkIndex.value == trueAnswer.value) {
        answerNode.classList = "right";
        rightNum.value++;
      } else {
        answerNode.classList = "error";
        errorNum.value++;
      }
    }
    checkStatus.value++;
  } else {
    // 跳转
    num.value++;
    await getData();
    // 重置
    checkStatus.value = 0;
    answerNode.classList = "";
    checkIndex.value = "";
    checkedMulArr.value = [false, false, false, false, false];
  }
};

// 获取题目数据
const getData = async () => {
  fullscreenLoading.value = true;
  const res = await getSubjectList({ ids: subjectData[num.value] });
  // const res = await getSubjectList({ ids: 1129 });
  if (res.code == 200) subjectInfo.value = res.data[0];

  // 给选项添加ABCDE
  if (subjectInfo.value.optionA)
    subjectInfo.value.optionA = "A、" + subjectInfo.value.optionA;
  if (subjectInfo.value.optionB)
    subjectInfo.value.optionB = "B、" + subjectInfo.value.optionB;
  if (subjectInfo.value.optionC)
    subjectInfo.value.optionC = "C、" + subjectInfo.value.optionC;
  if (subjectInfo.value.optionD)
    subjectInfo.value.optionD = "D、" + subjectInfo.value.optionD;
  if (subjectInfo.value.optionE)
    subjectInfo.value.optionE = "E、" + subjectInfo.value.optionE;
  fullscreenLoading.value = false;
};

onMounted(async () => {
  const res = await getRemainderSubjectList();
  if (res.code == 200) subjectData = res.data;

  await getData();
});
</script>

<style lang="scss" scoped>
.randomExercise {
  .title {
    font-size: 26px;
    font-weight: bold;
    text-align: center;
    letter-spacing: 2px;
  }
  .content {
    width: 100%;
    flex: 1;
    overflow-y: auto;
    box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.25);
    margin-top: 20px;
    padding: 32px 26px;
    min-height: 550px;
    position: relative;
    .item {
      border-bottom: 1px solid #eee;
      padding-bottom: 20px;
      margin-bottom: 32px;
    }
    .answer {
      display: flex;
      margin-top: 12px;
      p {
        display: none;
        margin-top: 10px;
      }
      .right {
        color: #12ba6b;
        display: block;
      }
      .error {
        color: #fb4c56;
        display: block;
      }
    }
    .static {
      position: absolute;
      bottom: 14px;
      left: 2%;
      display: flex;
      .right,
      .left {
        display: flex;
        margin-right: 80px;
      }
      img {
        width: 20px;
        height: 20px;
        margin-right: 4px;
      }
    }
    .checkBox {
      display: flex;
      flex-direction: column;
      margin: 12px 0 0 10px;
    }
    .confirm {
      margin: 10px 0 0 8px;
      width: 68px;
    }
  }
}
:deep(.el-radio.el-radio--large .el-radio__label),
:deep(.el-checkbox.el-checkbox--large .el-checkbox__label) {
  font-size: 16px;
}
:deep(.el-radio-group) {
  margin: 10px 0 0 10px;
  align-items: unset;
  flex-direction: column;
}
:deep(.el-radio.el-radio--large .el-radio__inner),
:deep(.el-checkbox.el-checkbox--large .el-checkbox__inner) {
  width: 18px;
  height: 18px;
}

/* 改变选中时单选按钮的填充色（小圆点） */
:deep(.el-radio__input.is-checked .el-radio__inner) {
  border-color: #12ba6b; /* Element UI 的主题色，可以根据需要修改 */
  background-color: #12ba6b; /* 填充色 */
}

/* 改变选中时标签的文本颜色（如果你想要的话） */
:deep(.el-radio__input.is-checked + .el-radio__label) {
  color: #12ba6b; /* 文本颜色 */
}

/* 如果你还想要改变鼠标悬停时的样式 */
:deep(.el-radio:hover .el-radio__inner) {
  border-color: #12ba6b; /* 悬停时边框颜色 */
}
:deep(.el-checkbox.el-checkbox--large) {
  height: 42px;
}
:deep(.el-checkbox) {
  margin-top: 8px;
  display: flex;
}
:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #12ba6b !important;
  border-color: #12ba6b !important;
}
:deep(.el-checkbox__input.is-checked + .el-checkbox__label) {
  color: #12ba6b;
}
</style>