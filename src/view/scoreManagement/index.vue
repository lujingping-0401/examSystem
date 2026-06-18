<template>
  <div class="scoreManagement">
    <div class="searchBox">
      <div class="ipt">
        <p style="width: 100px">考试名称</p>
        <el-input placeholder="请输入" v-model="examName" @input="getData()" />
      </div>
    </div>
    <el-table :data="tableData" border width="100%">
      <el-table-column prop="examTimeName" label="试卷场次" width="260px">
        <template #default="scope">
          <!-- <p>{{ scope.row.examTimeName ? scope.row.examTimeName : "无" }}</p> -->
          <p>{{ scope.row.examBegin }}至{{ scope.row.examEnd }}</p>
        </template>
      </el-table-column>
      <el-table-column prop="examType" label="考试类型">
        <template #default="scope">{{
          scope.row.examType == 0 ? "统一考试" : "模拟考试"
        }}</template>
      </el-table-column>
      <el-table-column prop="totalCount" label="考试人数">
        <template #default="scope">{{ scope.row.totalCount }}人</template>
      </el-table-column>
      <el-table-column prop="allowNum" label="允许考试次数">
        <template #default="scope">{{ scope.row.allowNum }}次</template>
      </el-table-column>
      <el-table-column prop="passScore" label="及格分数" width="180px">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.passScore"
            :min="1"
            :max="100"
            @change="handleChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="passCount" label="及格人数" width="120px" />
      <el-table-column prop="passRate" label="及格比例" width="120px" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button
            v-if="scope.row.totalCount"
            type="primary"
            :icon="View"
            @click="detailFun(scope.row)"
            style="margin-right: 10px"
            >成绩</el-button
          >
          <el-button v-else type="info" :icon="View" style="margin-right: 10px"
            >成绩</el-button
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
import { useRouter } from "vue-router";
import { getExamSummaryPage, updateExamPaper } from "@/api/unifiedTextApi.js";
import dayjs from "dayjs";

const router = useRouter();

const timeHorizon = ref([]);
const examName = ref("");
const examScore = ref("");
const startTime = ref("");
const endTime = ref("");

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
    examName: examName.value,
  };
  const res = await getExamSummaryPage(obj);
  if (res.code == 200) {
    tableData.value = res.data.records.map((item) => {
      item.examBegin = dayjs(item.examBegin).format("YYYY-MM-DD HH:mm");
      item.examEnd = dayjs(item.examEnd).format("YYYY-MM-DD HH:mm");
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

const detailFun = (row) => {
  localStorage.setItem("examId", row.examTimeId);
  router.push("/detailScore");
};

const handleChange = async (value) => {
  const params = {
    examTimeId: value.examTimeId,
    passScore: value.passScore,
  };
  const res = await updateExamPaper(params);
  console.log(res, "res");
};

onMounted(async () => {
  await getData();
});
</script>
  
<style lang="scss" scoped>
.scoreManagement {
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
.el-input-number {
  width: 130px;
}
</style>