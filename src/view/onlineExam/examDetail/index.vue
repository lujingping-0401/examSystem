<template>
  <div class="onlineExam">
    <div class="top" v-if="getRole() == 1">
      <el-form :model="formData" :inline="true">
        <el-form-item label="题目类型">
          <el-select v-model="formData.subjectType">
            <el-option label="请选择" value="" />
            <el-option label="判断题" value="0" />
            <el-option label="单选题" value="1" />
            <el-option label="多选题" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="题型类别">
          <el-select v-model="formData.optionType">
            <el-option label="请选择" value="" />
            <el-option label="政治理论" value="0" />
            <el-option label="辅警制度" value="1" />
            <el-option label="警务知识" value="2" />
            <el-option label="保密知识" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="题目">
          <el-input
            v-model="formData.examName"
            placeholder="请输入试卷名称"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="createExam">生成试卷</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="title" v-else>统一考试</div>
    <el-table :data="tableData" border style="width: 100%">
      <el-table-column prop="examName" label="考试名称" width="250px">
        <template #default="scope">
          <p>{{ scope.row.examName ? scope.row.examName : "无" }}</p>
        </template>
      </el-table-column>
      <el-table-column prop="examType" label="考试类型" width="180">
        <template #default="scoped">
          {{ scoped.row.examType == 0 ? "统一考试" : "模拟考试" }}
        </template>
      </el-table-column>
      <el-table-column label="考试时长">60分钟</el-table-column>
      <el-table-column label="考试总分">100</el-table-column>
      <el-table-column label="及格线">60</el-table-column>
      <el-table-column label="操作">
        <template #default="scoped">
          <el-button
            type="primary"
            @click="goExam(scoped.row)"
            v-if="getRole() != 1"
          >
            去考试</el-button
          >
          <el-switch
            v-else
            v-model="scoped.row.examStatus"
            class="ml-2"
            style="--el-switch-on-color: #13ce66"
            @change="changeValue(scoped.row)"
          />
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
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import {
  createExamPaperApi,
  getExamPaperPageApi,
  closeExamPaper,
} from "@/api/unifiedTextApi.js";
import { getRole } from "@/utils/role.js";
import { store } from "@/store/index.js"; // 引入 Pinia store

let router = useRouter();
let $Store = store(); // 实例化 store

let formData = ref({
  subjectType: "",
  optionType: "",
  examName: "",
});

// 分页
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const tableData = ref([]);

const isInitialized = ref(false);

const getDataFun = async () => {
  const res = await getExamPaperPageApi({
    pageNo: currentPage.value,
    pageSize: pageSize.value,
  });
  if (res.code == 200) {
    if (getRole() == 1) {
      tableData.value = res.data.records.map((item) => {
        if (item.examStatus) item.examStatus = true;
        else item.examStatus = false;
        return item;
      });
      total.value = res.data.total;
    } else {
      let n = 0;
      tableData.value = res.data.records.filter((item) => {
        if (item.examStatus == 1) {
          n++;
          return item;
        }
      });
      total.value = n;
    }
    currentPage.value = res.data.current;
    pageSize.value = res.data.size;
  }
};

const goExam = (row) => {
  // 使用 Pinia Store 传递数据
  $Store.editRowData = row;

  router.push( "/examDetail" );
};

const changeValue = async (row) => {
  // 使用普通对象来构建数据
  let params = {
    ids: [],
    status: row.examStatus ? 1 : 0,
  };

  // 添加id到ids数组
  let data = { id: row.id };
  params.ids.push(data.id);

  const res = await closeExamPaper(params);
  if (res.code == 200) {
    let tlt = params.status == 0 ? "关闭" : "开启";
    ElMessage({
      message: tlt + "试卷状态成功！",
      type: "success",
    });
    // 更新数据
    getDataFun();
  }
};

const createExam = async () => {
  const res = await createExamPaperApi({ ...formData.value });
  if (res.code == 200) {
    getDataFun();
    ElMessage({
      message: "生成试卷成功！",
      type: "success",
    });
    formData.value = {};
  }
};

const handleSizeChange = (val) => {
  pageSize.value = val;
  getDataFun();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getDataFun();
};

onMounted(() => {
  getDataFun();
});
</script>

<style lang="scss" scoped>
.top {
  display: flex;
  align-items: center;
  height: 42px;
  margin: 10px 0 16px 10px;
  :deep(.el-input) {
    width: 200px;
    height: 38px;
  }
  :deep(.el-button) {
    height: 36px;
    margin-left: 12px;
  }
  :deep(.el-select__wrapper),
  :deep(.el-select),
  :deep(.el-input) {
    width: 200px;
    height: 36px;
  }
  :deep(.el-form-item) {
    align-items: center;
  }
}

.title {
  font-size: 30px;
  text-align: center;
  margin-bottom: 14px;
  letter-spacing: 2px;
}

:deep(.el-table--border .el-table__cell) {
  text-align: center;
}
:deep(.el-table tr) {
  height: 52px;
}
.el-pagination {
  margin-top: 38px;
  float: right;
}
</style>