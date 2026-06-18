<template>
  <div class="questionTran">
    <el-table
      :data="tableData"
      border
      style="width: 100%"
      v-loading="loading"
      element-loading-text="加载中..."
    >
      <el-table-column prop="type" label="题型" />
      <el-table-column prop="count" label="试题数量" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" @click="goExercise(scope.$index)"
            >去练习</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { practiceGetSubject } from "@/api/dailyPracticeApi.js";
import { onMounted, ref } from "vue";
const router = useRouter();
const tableData = ref([
  { type: "判断题", count: 0 },
  { type: "单选题", count: 0 },
  { type: "多选题", count: 0 },
]);

let loading = ref(false);
let infoData = ref({});

const goExercise = (index) => {
  if (index == 0) {
    localStorage.setItem("idList", JSON.stringify(infoData.value.noJudgeList));
  } else if (index == 1) {
    localStorage.setItem("idList", JSON.stringify(infoData.value.noSingleList));
  } else if (index == 2) {
    localStorage.setItem(
      "idList",
      JSON.stringify(infoData.value.noMultipleList)
    );
  }
  router.push("/topicExercise");
};

// 获取数据
const getData = async () => {
  loading.value = true;
  const res = await practiceGetSubject();
  if (res.code == 200) {
    infoData.value = res.data;
    tableData.value[0].count = infoData.value.judgeTotal;
    tableData.value[1].count = infoData.value.singleTotal;
    tableData.value[2].count = infoData.value.multipleTotal;
    loading.value = false;
  }
};

onMounted(async () => {
  getData();
});
</script>

<style lang="scss" scoped>
.questionTran {
}

:deep(.el-table--border .el-table__cell) {
  text-align: center;
  height: 50px;
}

:deep(.el-table--border th.el-table__cell) {
  background-color: #f2f3f4;
}

:deep(.el-table thead) {
  color: #000 !important;
}
</style>