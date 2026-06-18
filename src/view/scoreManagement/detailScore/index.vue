<template>
  <div class="detailScore">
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
      <el-button
        type="primary"
        @click="downloadExcel()"
        style="margin-left: 400px; width: 76px; height: 34px"
        ><el-icon size="16"><Download /></el-icon>下载</el-button
      >
    </div>
    <el-table :data="tableData" border width="100%">
      <el-table-column prop="name" label="姓名" width="140px" />
      <el-table-column prop="idCard" label="身份证号" width="208px" />
      <el-table-column prop="tell" label="电话" width="160px" />
      <el-table-column prop="examName" label="考试名称" width="240px" />
      <!-- <el-table-column prop="startTime" label="开始时间" width="180px" />
      <el-table-column prop="endTime" label="结束时间" width="180px" /> -->
      <el-table-column prop="examTime" label="用时">
        <template #default="scope"> {{ scope.row.examTime }}分钟 </template>
      </el-table-column>
      <!-- <el-table-column prop="errorTotal" label="错题数" width="80px" /> -->
      <el-table-column prop="score" label="得分" />
      <el-table-column label="是否及格">
        <template #default="scope">
          {{ scope.row.score >= 80 ? "是" : "否" }}
        </template>
      </el-table-column>
      <!-- <el-table-column label="操作" width="160px">
        <template #default="scope">
          <el-button
            type="primary"
            :icon="View"
            @click="detailFun(scope.row)"
            style="margin-right: 10px"
            >详情</el-button
          >
        </template>
      </el-table-column> -->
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
    <img
      src="@/assets/images/backBtn.png"
      class="backBtn"
      @click="returnFun"
    />
  </div>
</template>
    
<script setup>
import { onMounted, ref } from "vue";
import { View } from "@element-plus/icons";
import { ElMessage } from "element-plus";
import { useRouter, useRoute } from "vue-router";
import { getExamHistory } from "@/api/unifiedTextApi.js";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import { getRole } from "@/utils/role.js";
import { store } from "@/store/index.js"; // 引入 Pinia store

const router = useRouter();
const route = useRoute();
const $Store = store(); // 实例化 store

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

// 下载excal
const downloadExcel = async () => {
  // 用于获取总数量
  let obj = {
    pageNo: 1,
    pageSize: 100,
    score: examScore.value,
    examTimeId: localStorage.getItem("examId"),
  };
  if (startTime.value)
    obj.startTime = dayjs(startTime.value).format("YYYY-MM-DD HH:mm:ss");
  if (endTime.value)
    obj.endTime = dayjs(endTime.value).format("YYYY-MM-DD HH:mm:ss");

  const res = await getExamHistory(obj);
  let total = 0;
  if (res.code == 200) total = res.data.total;
  const totalPages = Math.ceil(total / obj.pageSize); // 计算总页数
  // 2. 构造所有页的请求 Promise
  const requests = [];
  for (let page = 1; page <= totalPages; page++) {
    const req = getExamHistory({
      ...obj,
      pageNo: page,
    });
    requests.push(req);
  }

  // 3. 并行请求所有页数据
  const responses = await Promise.all(requests);

  // 4. 合并所有页的数据
  let allData = [];
  responses.forEach((res) => {
    if (res.code === 200 && res.data && res.data.records) {
      allData = allData.concat(res.data.records);
    }
  });

  console.log("全部数据：", allData);

  const excelData = ref([]);
  allData.forEach((item) => {
    excelData.value.push({
      姓名: item.name,
      身份证号码: item.idCard,
      电话: item.tell,
      考试名称: item.examName,
      用时: item.examTime + "分钟",
      得分: item.score + "分",
      是否及格: item.score >= 80 ? "是" : "否",
    });
  });
  const ws = XLSX.utils.json_to_sheet(excelData.value);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${tableData.value[0].examName}成绩汇总.xlsx`);
  ElMessage({
    message: "下载成功",
    type: "success",
  });
};

const getData = async () => {
  let obj = {
    pageNo: currentPage.value,
    pageSize: pageSize.value,
    score: examScore.value,
    examTimeId: localStorage.getItem("examId"),
  };
  if (startTime.value) obj.startTime = startTime.value;
  if (endTime.value) obj.endTime = endTime.value;

  const res = await getExamHistory(obj);
  if (res.code == 200) {
    tableData.value = res.data.records;
    total.value = res.data.total;
    currentPage.value = res.data.current;
    pageSize.value = res.data.size;
  }
};

const returnFun = () => {
  router.push("/scoreManagement");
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
  // 使用 Pinia Store 传递数据
  $Store.editRowData = row;
  
  // 使用常规的 router.push
  router.push("/practiceDetail");
};

onMounted(() => {
  getData();
});
</script>
    
  <style lang="scss" scoped>
.detailScore {
  .backBtn {
    position: fixed;
    right: 80px;
    bottom: 42px;
    width: 50px;
    height: 50px;
    cursor: pointer;
  }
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