<template>
  <div class="sequentialExercise">
    <div class="title">
      考试日常{{
        subjectObj.subjectType == 0
          ? "判断题"
          : subjectObj.subjectType == 1
          ? "单选题"
          : subjectObj.subjectType == 2
          ? "多选题"
          : ""
      }}练习
    </div>
    <div class="content">
      <div class="items">
        <div class="item">
          <div class="itemTlt">
            {{ num + 1 }}、{{ subjectObj.title }}({{
              subjectObj.subjectType == 0
                ? "判断题"
                : subjectObj.subjectType == 1
                ? "单选题"
                : subjectObj.subjectType == 2
                ? "多选题"
                : ""
            }})
          </div>
          <el-radio-group
            v-model="checkIndex"
            @change="changeValue"
            v-if="subjectObj.subjectType != 2"
          >
            <el-radio label="0" size="large">
              {{
                subjectObj.optionA ? subjectObj.optionA : "A、正确"
              }}</el-radio
            >
            <el-radio label="1" size="large">
              {{
                subjectObj.optionB ? subjectObj.optionB : "B、错误"
              }}</el-radio
            >
            <el-radio label="2" size="large" v-if="subjectObj.subjectType">{{
              subjectObj.optionC
            }}</el-radio>
            <el-radio label="3" size="large" v-if="subjectObj.subjectType">{{
              subjectObj.optionD
            }}</el-radio>
          </el-radio-group>
          <div v-else>
            <el-checkbox
              v-model="checkedMulArr[0]"
              :label="subjectObj.optionA"
            />
            <el-checkbox
              v-model="checkedMulArr[1]"
              :label="subjectObj.optionB"
            />
            <el-checkbox
              v-model="checkedMulArr[2]"
              :label="subjectObj.optionC"
            />
            <el-checkbox
              v-model="checkedMulArr[3]"
              :label="subjectObj.optionD"
            />
            <el-checkbox
              v-model="checkedMulArr[4]"
              :label="subjectObj.optionE"
              v-if="subjectObj.optionE"
            />
          </div>
          <div class="answer">
            <p v-if="subjectObj.subjectType === 0">
              正确答案：{{ subjectObj.judgeTrue }}
            </p>
            <p v-if="subjectObj.subjectType === 1">
              正确答案：{{ subjectObj.optionOnlyTrue }}
            </p>
            <p v-if="subjectObj.subjectType === 2">
              正确答案：{{ subjectObj.optionMoreTrue }}
            </p>
          </div>
        </div>
        <!-- 切换题目 -->
        <div class="switchover">
          <!-- <el-button type="primary" :icon="Back" @click="lastFun"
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
            >/{{ total }}
          </p>
        </div>
      </div>
      <img
        src="@/assets/images/backBtn.png"
        class="backBtn"
        @click="returnFun"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { Back, Right } from "@element-plus/icons-vue";
import { practiceGetSubject } from "@/api/dailyPracticeApi.js";
import { getSubjectList } from "@/api/commonApi.js";
import { useRouter } from "vue-router";
const router = useRouter();

const checkIndex = ref("");
const radioValue = ref("");

let num = ref(0);
let subjectObj = ref({});
let total = ref(0);
let noSortList = ref([]);
let checkedMulArr = ref([false, false, false, false, false]);
// 状态
let checkStatus = ref(0);
// 对的数量和错的数量
let rightNum = ref(0);
let errorNum = ref(0);

const changeValue = (value) => {
  radioValue.value = value;
};

const returnFun = () => {
  router.push("/questionTran");
};

const nextFun = () => {
  let answerNode = document.querySelector(".answer p");
  if (checkStatus.value === 0) {
    // 显示答案
    // 将判断和单选的答案ABC转为012格式
    let trueAnswer = ref(false);

    if (subjectObj.value != 2) {
      if (
        subjectObj.value.judgeTrue == "A" ||
        subjectObj.value.optionOnlyTrue == "A"
      )
        trueAnswer.value = "0";
      else if (
        subjectObj.value.judgeTrue == "B" ||
        subjectObj.value.optionOnlyTrue == "B"
      )
        trueAnswer.value = "1";
      else if (
        subjectObj.value.judgeTrue == "C" ||
        subjectObj.value.optionOnlyTrue == "C"
      )
        trueAnswer.value = "2";
      else if (
        subjectObj.value.judgeTrue == "D" ||
        subjectObj.value.optionOnlyTrue == "D"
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

      if (groopTrue.value == subjectObj.value.optionMoreTrue.trim()) {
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
    num.value++;
    getData();
    // 重置
    answerNode.classList = "";
    checkStatus.value = 0;
    checkedMulArr.value = [false, false, false, false, false];
    checkIndex.value = "";
  }
};

const getData = async () => {
  const res = await getSubjectList({ ids: noSortList.value[num.value] });
  if (res.code == 200) {
    subjectObj.value = res.data[0];
    if (subjectObj.value.optionA)
      subjectObj.value.optionA = "A、" + res.data[0].optionA;
    if (subjectObj.value.optionB)
      subjectObj.value.optionB = "B、" + res.data[0].optionB;
    if (subjectObj.value.optionC)
      subjectObj.value.optionC = "C、" + res.data[0].optionC;
    if (subjectObj.value.optionD)
      subjectObj.value.optionD = "D、" + res.data[0].optionD;
    if (subjectObj.value.optionE)
      subjectObj.value.optionE = "E、" + res.data[0].optionE;
  }
};

onMounted(async () => {
  total.value = JSON.parse(localStorage.getItem("idList")).length;
  noSortList.value = JSON.parse(localStorage.getItem("idList"));
  await getData();
});
</script>

<style lang="scss" scoped>
.sequentialExercise {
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
    .backBtn {
      position: absolute;
      right: 40px;
      bottom: 18px;
      width: 38px;
      height: 38px;
      cursor: pointer;
    }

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
        display: block;
        color: #12ba6b;
      }

      .error {
        display: block;
        color: #fb4c56;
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
  border-color: #12ba6b;
  /* Element UI 的主题色，可以根据需要修改 */
  background-color: #12ba6b;
  /* 填充色 */
}

/* 改变选中时标签的文本颜色（如果你想要的话） */
:deep(.el-radio__input.is-checked + .el-radio__label) {
  color: #12ba6b;
  /* 文本颜色 */
}

/* 如果你还想要改变鼠标悬停时的样式 */
:deep(.el-radio:hover .el-radio__inner) {
  border-color: #12ba6b;
  /* 悬停时边框颜色 */
}

:deep(.el-checkbox.el-checkbox--large) {
  height: 42px;
}
:deep(.el-checkbox) {
  display: flex;
  margin-top: 6px;
}
</style>