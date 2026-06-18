<template>
  <div class="myGrade">
    <div class="searchBox">
      <div class="ipt">
        <p>考试时间</p>
        <el-date-picker
          v-model="timeHorizon"
          type="datetimerange"
          range-separator="--"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          style="width: 302px"
          @change="timeChange"
        />
      </div>
      <div class="ipt">
        <p style="width: 100px">考试名称</p>
        <el-input placeholder="请输入" v-model="examName" @input="getData()" />
      </div>
      <div class="ipt">
        <p style="width: 122px">考试分数</p>
        <el-input
          placeholder="请输入"
          v-model="examScore"
          @input="getData()"
          type="number"
          min="0"
          max="100"
        />
      </div>
    </div>
    <el-table :data="tableData" border width="100%">
      <el-table-column prop="examName" label="考试名称" width="240px">
        <template #default="scope">
          {{ scope.row.examName ? scope.row.examName : "无" }}
        </template>
      </el-table-column>
      <el-table-column prop="startTime" label="开始时间" width="200px" />
      <el-table-column prop="endTime" label="结束时间" width="200px" />
      <el-table-column prop="examTime" label="考试用时">
        <template #default="scope"> {{ scope.row.examTime }}分钟 </template>
      </el-table-column>
      <el-table-column prop="score" label="考试得分" />
      <el-table-column label="是否及格">
        <template #default="scope">
          {{ scope.row.score >= scope.row.passScore ? "是" : "否" }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160px">
        <template #default="scope">
          <el-button
            type="primary"
            :icon="View"
            @click="detailFun(scope.row)"
            style="margin-right: 10px"
            >详情</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      :currentPage="currentPage"
      :page-size="pageSize"
      :page-sizes="[2, 5, 10, 20]"
      :background="true"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    <el-dialog
      v-model="dialogVisible"
      title="考试明细"
      width="60%"
      :before-close="handleClose"
    >
      <div class="content">
        <div class="item">
          <div class="left">
            <p>考试时间:2024-07-24 10:00:02</p>
            <p>考试得分：80分</p>
            <p>考试状态:已考完</p>
          </div>
          <div class="right">
            <p>考试用时：60分钟</p>
            <p>是否合格：是</p>
          </div>
        </div>
        <div class="item">
          <div class="left">
            <p>考试时间:2024-07-20 12:00:02</p>
            <p>考试得分：45分</p>
            <p>考试状态:已考完</p>
          </div>
          <div class="right">
            <p>考试用时：56分钟</p>
            <p>是否合格：否</p>
          </div>
        </div>
        <div class="item">
          <div class="left">
            <p>考试时间:2024-07-20 12:00:02</p>
            <p>考试得分：45分</p>
            <p>考试状态:已考完</p>
          </div>
          <div class="right">
            <p>考试用时：56分钟</p>
            <p>是否合格：否</p>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { View } from "@element-plus/icons";
import { useRouter, useRoute } from "vue-router";
import { getExamHistory } from "@/api/unifiedTextApi.js";
import { store } from "@/store/index.js"; // 修正为正确的导入路径
import dayjs from "dayjs";

const router = useRouter();
const route = useRoute();
const $Store = store(); // 实例化 store

const timeHorizon = ref([]);
const examName = ref("");
const examScore = ref("");
const startTime = ref("");
const endTime = ref("");
let infoArr = ref([]);

const tableData = ref([]);
const dialogVisible = ref(false);

// 分页
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const handleSizeChange = (val) => {
  pageSize.value = val;
  getData();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getData();
};

const handleClose = () => {
  dialogVisible.value = false;
};

const getData = async () => {
  let obj = {
    pageNo: currentPage.value,
    pageSize: pageSize.value,
    score: examScore.value,
    examName: examName.value,
  };
  if (startTime.value) obj.startTime = startTime.value;
  if (endTime.value) obj.endTime = endTime.value;

  const res = await getExamHistory(obj);
  if (res.code == 200) {
    tableData.value = res.data.records.map((item) => {
      infoArr.value.forEach((i) => {
        if (i.examId == item.examId) {
          item.passScore = i.passScore;
        }
      });
      return item;
    });

    total.value = res.data.total;
    currentPage.value = res.data.current;
    pageSize.value = res.data.size;
  }
};

// 时间改变时
const timeChange = (value) => {
  if (value) {
    startTime.value = value[0].toISOString();
    endTime.value = value[1].toISOString();
  } else {
    startTime.value = "";
    endTime.value = "";
  }
  getData();
};

const detailFun = async (row) => {
  // 将数据存入 Pinia Store
  $Store.examDetailData = row;

  // 使用常规的 router.push
  router.push("/practiceDetail");
};

// const getPassScore = async () => {
//   let obj = {
//     pageNo: 1,
//     pageSize: pageSize.value,
//   };
//   infoArr.value = [];
//   const res = await getExamSummaryPage(obj);
//   if (res.code == 200) {
//     res.data.records.forEach((item) => {
//       infoArr.value.push({
//         examId: item.examId,
//         passScore: item.passScore,
//       });
//     });
//   }
// };

onMounted(async () => {
  await getData();
});
</script>

<style lang="scss" scoped>
.myGrade {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
  height: 84vh;
  .searchBox {
    display: flex;
    margin-bottom: 20px;

    .ipt {
      display: flex;
      align-items: center;

      p {
        margin: 0 8px 0 42px;
      }
    }
  }

  .content {
    margin: 10px 2%;

    .item {
      height: 140px;
      box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.25);
      padding: 30px;
      display: flex;
      margin-bottom: 24px;

      .left {
        margin-right: 24%;
      }

      p {
        margin-bottom: 12px;
        color: #303133;
      }
    }
  }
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

.dialog-footer button:first-child {
  margin-right: 10px;
}

.el-pagination {
  margin-top: 38px;
  float: right;
}

:deep(.el-table tr) {
  height: 56px;
}
</style>