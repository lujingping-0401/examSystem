<template>
  <div class="textManage">
    <el-table :data="tableData" style="width: 70%; margin-left: 14%" border>
      <el-table-column type="index" label="编号" width="140px" />
      <el-table-column property="type" label="题目类型" />
      <el-table-column property="num" label="题目数量" />
      <el-table-column property="address" label="操作">
        <template #default="scoped">
          <el-button type="primary" @click="lookDetail(scoped.row)">
            <el-icon style="margin-right: 4px"><Search /></el-icon>
            查看</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { getSubjectPage } from "@/api/textManageApi.js";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";

const router = useRouter();

const tableData = ref([
  { type: "全部", num: "" },
  { type: "判断题", num: "" },
  { type: "单选题", num: "" },
  { type: "多选题", num: "" },
  { type: "实时政治", num: "" },
  { type: "辅警管理制度", num: "" },
  { type: "法律基础知识", num: "" },
  { type: "保密管理知识", num: "" },
]);
const num = ref(0);

const params = reactive({
  subjectType: "",
  optionType: "",
  pageNo: 1,
  pageSize: 10,
});

const lookDetail = (row) => {
  let type = ref("");
  switch (row.type) {
    case "全部":
      break;
    case "判断题":
      type.value = 0;
      break;
    case "单选题":
      type.value = 1;
      break;
    case "多选题":
      type.value = 2;
      break;
    case "实时政治":
      type.value = 3;
      break;
    case "辅警管理制度":
      type.value = 4;
      break;
    case "法律基础知识":
      type.value = 5;
      break;
    case "保密管理知识":
      type.value = 6;
      break;
  }
  router.push({
    path: "/textList",
    query: {
      type: type.value,
    },
  });
};

const getData = async () => {
  const res = await getSubjectPage(params);
  if (res.code == 200) {
    tableData.value[num.value++].num = res.data.total;
  }
};

onMounted(async () => {
  try {
    // ✅ 优化：使用 Promise.all() 并发请求，将 8 次串行调用改为 1 次并发
    const requests = [
      // 全部题目
      getSubjectPage({ subjectType: "", optionType: "", pageNo: 1, pageSize: 10 }),
      // 判断题
      getSubjectPage({ subjectType: 0, optionType: "", pageNo: 1, pageSize: 10 }),
      // 单选题
      getSubjectPage({ subjectType: 1, optionType: "", pageNo: 1, pageSize: 10 }),
      // 多选题
      getSubjectPage({ subjectType: 2, optionType: "", pageNo: 1, pageSize: 10 }),
      // 实时政治
      getSubjectPage({ subjectType: "", optionType: 0, pageNo: 1, pageSize: 10 }),
      // 辅警管理制度
      getSubjectPage({ subjectType: "", optionType: 1, pageNo: 1, pageSize: 10 }),
      // 法律基础知识
      getSubjectPage({ subjectType: "", optionType: 2, pageNo: 1, pageSize: 10 }),
      // 保密管理知识
      getSubjectPage({ subjectType: "", optionType: 3, pageNo: 1, pageSize: 10 }),
    ];

    // ✅ 并发执行所有请求
    const results = await Promise.all(requests);
    
    // ✅ 一次性更新所有数据
    results.forEach((res, index) => {
      if (res.code == 200) {
        tableData.value[index].num = res.data.total;
      }
    });
  } catch (error) {
    console.error("❌ 加载题目数据失败:", error);
    ElMessage({
      message: "加载题目数据失败，请刷新重试",
      type: "error",
    });
  }
});
</script>

<style lang="scss" scoped>
:deep(.el-table td.el-table__cell),
:deep(.el-table th.el-table__cell.is-leaf) {
  text-align: center;
}
:deep(.el-table--border th.el-table__cell) {
  background-color: #f2f3f4;
}
:deep(.el-table tr) {
  height: 60px;
  font-size: 15px;
}
</style>