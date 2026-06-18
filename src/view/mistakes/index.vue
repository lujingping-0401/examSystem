<template>
  <div class="myGrade">
    <div class="item">
      <div class="title">
        {{ obj.title }}
      </div>
      <el-radio-group v-model="judgeValue" @change="judgeValueFun">
        <el-radio
          v-for="(item, index) in obj.checks"
          :key="index"
          :label="index + 1"
          size="large"
          >{{ item }}</el-radio
        >
      </el-radio-group>
      <div style="color: red; margin-top: 18px" v-show="!isError">
        正确答案:B
      </div>
    </div>
    <div class="btns">
      <el-button type="primary" @click="nextQuestion">继续下一题</el-button>
      <el-button type="info" @click="goBack">返回</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
const route = useRouter();

let judgeValue = ref("");
const question = reactive([
  {
    title: '【判断题】被称为"万园之园"的我国古典园林是颐和园。',
    checks: ["正确", "错误"],
  },
  {
    title:
      "【单选题】根据《‌中华人民共和国治安管理处罚法》‌，‌扰乱公共秩序的行为，‌处以警告或者？‌",
    checks: ["A.罚款", "B.拘留", "C.劳动教养", "D.社区服务"],
  },
]);

let n = 0;
let obj = ref(question[n++]);
let isError = ref(true);

const judgeValueFun = (value) => {
  judgeValue.value = value;
};
const goBack = () => {
  route.push("textManage");
};
const nextQuestion = () => {
  if (judgeValue.value == "") {
    ElMessage({
      showClose: true,
      message: "请选择正确答案！",
      type: "warning",
    });
  } else if (judgeValue.value == "2") {
    ElMessage({
      showClose: true,
      message: "回答正确！",
      type: "success",
    });
    if (n < 2) {
      obj.value = question[n++];
    } else {
      ElMessage({
        showClose: true,
        message: "已经是最后一题啦！",
        type: "warning",
      });
    }
    isError.value = true;
    judgeValue.value = "";
  } else {
    isError.value = false;
  }
};
</script>

<style lang="scss" scoped>
.myGrade {
  .item {
    box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.2);
    padding: 28px 20px;
  }

  .btns {
    margin-top: 20px;
  }
}

:deep(.el-radio-group) {
  margin: 10px 0 0 10px;
  align-items: unset;
  flex-direction: column;
}
</style>