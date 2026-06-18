<template>
  <div class="textList">
    <el-form :inline="true" :model="formData" class="demo-form-inline">
      <el-form-item label="题目">
        <el-input
          v-model="formData.title"
          @input="getData()"
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="题目类型" v-if="subjectTrue">
        <el-select v-model="formData.subjectType" @change="getData()">
          <el-option label="请选择" value="" />
          <el-option label="判断题" value="0" />
          <el-option label="单选题" value="1" />
          <el-option label="多选题" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="题目类别" v-if="optionTrue">
        <el-select v-model="formData.optionType" @change="getData()">
          <el-option label="请选择" value="" />
          <el-option label="实时政治" value="0" />
          <el-option label="辅警管理制度" value="1" />
          <el-option label="法律管理知识" value="2" />
          <el-option label="保密管理知识" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="getRole() == 1">
        <el-button type="primary" @click="addSubject" style="float: right">
          <el-icon>
            <Plus />
          </el-icon>
          添加</el-button
        >
      </el-form-item>
      <el-form-item>
        <el-button type="primary" style="float: right" @click="downTemplate()">
          <el-icon>
            <Download />
          </el-icon>
          下载模板</el-button
        >
      </el-form-item>
      <el-form-item>
        <input
          id="fileInput"
          type="file"
          @change="handleFileChange"
          accept=".xlsx, .xls"
          style="display: none"
        />
        <el-button
          type="primary"
          style="float: right"
          @click="openFileSelector"
        >
          <el-icon>
            <Upload />
          </el-icon>
          导入
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="downloadExcel">
          <el-icon size="16"><Upload /></el-icon>导出
        </el-button>
      </el-form-item>
    </el-form>
    <el-table :data="tableData" style="width: 100%; overflow-x: auto" border>
      <el-table-column prop="title" label="题目" width="300px">
        <template #default="scoped">
          <p class="ellipsis">{{ scoped.row.title }}</p>
        </template>
      </el-table-column>
      <el-table-column prop="updatedTime" label="更新时间" width="220px" />
      <el-table-column prop="subjectType" label="题目类型" width="120px">
        <template #default="scoped">
          {{
            scoped.row.subjectType == 0
              ? "判断题"
              : scoped.row.subjectType == 1
              ? "单选题"
              : "多选题"
          }}
        </template>
      </el-table-column>
      <el-table-column prop="optionType" label="题目类别" width="120px">
        <template #default="scoped">
          {{
            scoped.row.optionType === 0
              ? "实时政治"
              : scoped.row.optionType == 1
              ? "辅警管理制度"
              : scoped.row.optionType == 2
              ? "法律管理知识"
              : "保密管理知识"
          }}
        </template>
      </el-table-column>
      <el-table-column prop="optionA" label="选项A" width="200px">
        <template #default="scoped">
          <p
            :class="{
              ellipsis: scoped.row.optionA && scoped.row.optionA != '正确',
            }"
          >
            {{ scoped.row.optionA ? scoped.row.optionA : "正确" }}
          </p>
        </template>
      </el-table-column>
      <el-table-column prop="optionB" label="选项B" min-width="200px">
        <template #default="scoped">
          <p
            :class="{
              ellipsis: scoped.row.optionB && scoped.row.optionB != '错误',
            }"
          >
            {{ scoped.row.optionB ? scoped.row.optionB : "错误" }}
          </p>
        </template>
      </el-table-column>
      <el-table-column
        prop="optionC"
        label="选项C"
        min-width="200px"
        v-if="formData.subjectType != '0'"
      >
        <template #default="scoped">
          <p :class="{ ellipsis: scoped.row.optionC }">
            {{ scoped.row.optionC ? scoped.row.optionC : "无" }}
          </p>
        </template></el-table-column
      >
      <el-table-column
        prop="optionD"
        label="选项D"
        min-width="200px"
        v-if="formData.subjectType != '0'"
      >
        <template #default="scoped">
          <p :class="{ ellipsis: scoped.row.optionD }">
            {{ scoped.row.optionD ? scoped.row.optionD : "无" }}
          </p>
        </template>
      </el-table-column>
      <el-table-column
        prop="optionE"
        label="选项E"
        min-width="200px"
        v-if="formData.subjectType != '0' && formData.subjectType != '1'"
      >
        <template #default="scoped">
          <p :class="scoped.row.optionE ? 'ellipsis' : ''">
            {{ scoped.row.optionE ? scoped.row.optionE : "无" }}
          </p>
        </template></el-table-column
      >
      <el-table-column prop="judgeTrue" label="答案" min-width="120px">
        <template #default="scoped">
          {{
            scoped.row.judgeTrue
              ? scoped.row.judgeTrue
              : scoped.row.optionOnlyTrue
              ? scoped.row.optionOnlyTrue
              : scoped.row.optionMoreTrue
          }}
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        width="200px"
        fixed="right"
        v-if="getRole() == 1 || getRole() == 0"
      >
        <template #default="scoped">
          <el-button
            type="primary"
            style="margin-right: 6px"
            @click="editInfo(scoped.row)"
            >修改</el-button
          >
          <el-popconfirm
            confirm-button-text="确定"
            cancel-button-text="取消"
            title="确定删除该题目吗?"
            width="220px"
            @confirm="deleteFun(scoped.row.id)"
          >
            <template #reference>
              <el-button type="danger">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      :currentPage="formData.pageNo"
      :page-size="formData.pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :background="true"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      width="700px"
      :before-close="handleClose"
    >
      <el-form
        :model="editFormData"
        class="demo-form-inline"
        :rules="rules"
        ref="myFormRef"
      >
        <el-form-item style="margin-bottom: 0">
          <el-col :span="11">
            <el-form-item label="题目类型" prop="subjectType">
              <el-select v-model="editFormData.subjectType">
                <el-option label="请选择" value="" />
                <el-option label="判断题" :value="0" />
                <el-option label="单选题" :value="1" />
                <el-option label="多选题" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="题目类别" prop="optionType">
              <el-select v-model="editFormData.optionType">
                <el-option label="请选择" value="" />
                <el-option label="实时政治" :value="0" />
                <el-option label="辅警管理制度" :value="1" />
                <el-option label="法律管理知识" :value="2" />
                <el-option label="保密管理知识" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="题 目" prop="title">
          <el-input
            placeholder="请输入题目"
            type="textarea"
            v-model="editFormData.title"
          />
        </el-form-item>
        <el-form-item label="选项A">
          <el-input
            placeholder="请输入选项A"
            type="textarea"
            v-model="editFormData.optionA"
          />
        </el-form-item>
        <el-form-item label="选项B">
          <el-input
            placeholder="请输入选项B"
            type="textarea"
            v-model="editFormData.optionB"
          />
        </el-form-item>
        <el-form-item label="选项C" v-if="editFormData.subjectType != 0">
          <el-input
            placeholder="请输入选项C"
            type="textarea"
            v-model="editFormData.optionC"
          />
        </el-form-item>
        <el-form-item label="选项D" v-if="editFormData.subjectType != 0">
          <el-input
            placeholder="请输入选项D"
            type="textarea"
            v-model="editFormData.optionD"
          />
        </el-form-item>
        <el-form-item label="选项E" v-if="editFormData.subjectType == 2">
          <el-input
            placeholder="请输入选项E"
            type="textarea"
            v-model="editFormData.optionE"
          />
        </el-form-item>
        <el-form-item label="答 案" prop="answer">
          <!-- 判断 -->
          <el-input
            placeholder="请输入答案"
            v-if="judgeShow"
            v-model="editFormData.judgeTrue"
            @blur="changeAnswer"
          />
          <!-- 单选 -->
          <el-input
            placeholder="请输入答案"
            v-if="optionOnlyShow"
            v-model="editFormData.optionOnlyTrue"
            @blur="changeAnswer"
          />
          <!-- 多选 -->
          <el-input
            placeholder="请输入答案"
            v-if="optionMoreShow"
            v-model="editFormData.optionMoreTrue"
            @blur="changeAnswer"
          />
        </el-form-item>
        <el-form-item label="分数" prop="score">
          <el-input
            v-model="editFormData.score"
            type="number"
            placeholder="请输入分数"
          />
        </el-form-item>
        <el-form-item style="float: right; margin-right: 40px">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="submitInfo(myFormRef)"
            >确定</el-button
          >
        </el-form-item>
      </el-form>
    </el-dialog>
    <img
      src="@/assets/images/backBtn.png"
      class="backBtn"
      @click="returnFun"
    />
  </div>
</template>

<script setup>
import { getRole } from "@/utils/role.js";
import { onMounted, ref, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  getSubjectPage,
  saveOrUpdateSubject,
  deleteSubject,
  downloadSubjectTemplate,
  importSubject,
  exportAllSubject,
} from "@/api/textManageApi.js";
import { ElMessage, ElMessageBox } from "element-plus";
const route = useRoute();
const router = useRouter();

const dialogVisible = ref(false);

const formData = ref({
  subjectType: "",
  optionType: "",
  title: "",
  pageNo: 1,
  pageSize: 10,
});
const tableData = ref([]);
const total = ref(0);

let myFormRef = ref(null);
const editFormData = ref({});
const rules = reactive({
  subjectType: [
    {
      required: true,
      message: "请选择题目类型",
      trigger: "change",
    },
  ],
  optionType: [
    {
      required: true,
      message: "请选择题目类别",
      trigger: "change",
    },
  ],
  title: [
    {
      required: true,
      message: "请输入题目",
      trigger: "blur",
    },
  ],
  answer: [
    {
      required: true,
      message: "请输入答案",
      trigger: "blur",
    },
  ],
  score: [
    {
      required: true,
      message: "请输入分数",
      trigger: "blur",
    },
  ],
});

let title = ref("修改题目");

const subjectTrue = ref(true);
const optionTrue = ref(true);

const judgeShow = ref(false);
const optionOnlyShow = ref(false);
const optionMoreShow = ref(false);

const handleClose = () => {
  if (myFormRef.value) {
    myFormRef.value.resetFields(); // 调用 Element Plus 的 resetFields 方法
  }
  dialogVisible.value = false;
  editFormData.value = {};
};

const changeAnswer = () => {
  if (judgeShow.value) editFormData.value.answer = editFormData.value.judgeTrue;
  else if (optionOnlyShow.value)
    editFormData.value.answer = editFormData.value.optionOnlyTrue;
  else if (optionMoreShow.value)
    editFormData.value.answer = editFormData.value.optionMoreTrue;
};

const returnFun = () => {
  router.push("/textManage");
};

// 下载模板
const downTemplate = async () => {
  const res = await downloadSubjectTemplate();
  // 生成地址
  const url = window.URL.createObjectURL(res);
  // 创建标签a
  let a = document.createElement("a");
  // 设置隐藏
  a.style.display = "none";
  // 给a标签地址
  a.href = url;
  // 设置属性download和值
  a.setAttribute("download", `习题导入模板.xlsx`);
  // 把a标签放入body
  document.body.appendChild(a);
  // 调用手动点击事件
  a.click();
  // 释放该文件引用地址
  window.URL.revokeObjectURL(url);
  // 移除a标签
  document.body.removeChild(a);

  ElMessage({
    message: "下载模板成功",
    type: "success",
  });
};

let file = ref(null);

const handleFileChange = async (event) => {
  file.value = event.target.files[0];
  const formData = new FormData();
  formData.append("file", file.value);
  const res = await importSubject(formData);
  if (res.data.length == 0) {
    ElMessage({
      message: "导入习题成功",
      type: "success",
    });
    getData();
  } else {
    ElMessage({
      message: `第${res.data[0].rowNum}行中，${res.data[0].rowTips}`,
      type: "warning",
    });
  }
};

const openFileSelector = () => {
  document.getElementById("fileInput").click();
};

// 导出
const downloadExcel = async () => {
  const params = {
    subjectType: null,
    optionType: null,
    title: null,
    pageNo: 0,
    pageSize: 0,
  };
  const res = await exportAllSubject(params);

  // 生成地址
  const url = window.URL.createObjectURL(res);
  // 创建标签a
  let a = document.createElement("a");
  // 设置隐藏
  a.style.display = "none";
  // 给a标签地址
  a.href = url;
  // 设置属性download和值
  a.setAttribute("download", `习题表.xlsx`);
  // 把a标签放入body
  document.body.appendChild(a);
  // 调用手动点击事件
  a.click();
  // 释放该文件引用地址
  window.URL.revokeObjectURL(url);
  // 移除a标签
  document.body.removeChild(a);

  ElMessage({
    message: "导出成功",
    type: "success",
  });
};

const submitInfo = async (formEl) => {
  // 判断答案输入框是否有值
  if (judgeShow.value) editFormData.value.answer = editFormData.value.judgeTrue;
  else if (optionOnlyShow.value)
    editFormData.value.answer = editFormData.value.optionOnlyTrue;
  else if (optionMoreShow.value)
    editFormData.value.answer = editFormData.value.optionMoreTrue;

  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      // 把判断的CDE的答案清空
      if (editFormData.value.subjectType == 0) {
        editFormData.value.optionC = null;
        editFormData.value.optionD = null;
        editFormData.value.optionE = null;
      }
      // 把单选的E的答案清空
      if (editFormData.value.subjectType == 1) {
        editFormData.value.optionE = null;
      }

      let answer = editFormData.value.judgeTrue
        ? editFormData.value.judgeTrue
        : editFormData.value.optionOnlyTrue
        ? editFormData.value.optionOnlyTrue
        : editFormData.value.optionMoreTrue;

      editFormData.value.judgeTrue = "";
      editFormData.value.optionOnlyTrue = "";
      editFormData.value.optionMoreTrue = "";

      if (editFormData.value.subjectType == 0) {
        editFormData.value.judgeTrue = answer;
      } else if (editFormData.value.subjectType == 1) {
        editFormData.value.optionOnlyTrue = answer;
      } else if (editFormData.value.subjectType == 2) {
        editFormData.value.optionMoreTrue = answer;
      }

      const res = await saveOrUpdateSubject(editFormData.value);
      if (res.code == 200) {
        getData();
        ElMessage({
          showClose: true,
          message: "修改成功！",
          type: "success",
        });
        editFormData.value = {};
        dialogVisible.value = false;
      }
    }
  });
};

// 添加题目
const addSubject = () => {
  title.value = "添加题目";
  dialogVisible.value = true;
  optionOnlyShow.value = true;
  judgeShow.value = false;
  optionMoreShow.value = false;
};

// 删除题目
const deleteFun = async (rowId) => {
  const params = new FormData();
  params.append("id", rowId);
  const res = await deleteSubject(params);
  if (res.code == 200) {
    ElMessage({
      showClose: true,
      message: "删除成功！",
      type: "success",
    });
    getData();
  }
};

const editInfo = (row) => {
  // 将答案的显示重置
  judgeShow.value = false;
  optionOnlyShow.value = false;
  optionMoreShow.value = false;

  title.value = "修改题目";
  dialogVisible.value = true;
  editFormData.value = JSON.parse(JSON.stringify(row));
  // 多选的话判断E有没有内容
  if (editFormData.value.subjectType == 2) {
    editFormData.value.optionE = editFormData.value.optionE
      ? editFormData.value.optionE
      : "无";
  }
  // 判断的话给A和B转为正确和错误
  if (editFormData.value.subjectType == 0) {
    editFormData.value.optionA = editFormData.value.optionA
      ? editFormData.value.optionA
      : "正确";
    editFormData.value.optionB = editFormData.value.optionB
      ? editFormData.value.optionB
      : "错误";
  }
  // 判断哪个显示
  if (editFormData.value.subjectType === 0) judgeShow.value = true;
  else if (editFormData.value.subjectType == 1) optionOnlyShow.value = true;
  else if (editFormData.value.subjectType == 2) optionMoreShow.value = true;
};

const handleCurrentChange = (val) => {
  formData.value.pageNo = val;
  getData();
};

const handleSizeChange = (val) => {
  formData.value.pageSize = val;
  getData();
};

const getData = async () => {
  const res = await getSubjectPage(formData.value);
  if (res.code == 200) {
    tableData.value = res.data.records;
    total.value = res.data.total;
  }
};

onMounted(async () => {
  if (
    route.query.type == "0" ||
    route.query.type == "1" ||
    route.query.type == "2"
  ) {
    formData.value.subjectType = Number(route.query.type);
    subjectTrue.value = false;
  } else if (
    route.query.type == "3" ||
    route.query.type == "4" ||
    route.query.type == "5" ||
    route.query.type == "6"
  ) {
    formData.value.optionType = Number(route.query.type) - 3;
    optionTrue.value = false;
  }

  await getData();
});
</script>

<style lang="scss" scoped>
.textList {
  .ellipsis {
    display: -webkit-box;
    -webkit-line-clamp: 2; /* 限制在一个块元素显示的文本的行数 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: left;
    margin-left: 4px;
  }
  .backBtn {
    position: fixed;
    right: 180px;
    bottom: 142px;
    width: 50px;
    height: 50px;
    cursor: pointer;
  }
}
:deep(.el-table td.el-table__cell),
:deep(.el-table th.el-table__cell.is-leaf) {
  text-align: center;
}
:deep(.el-table--border th.el-table__cell) {
  background-color: #f2f3f4;
}
:deep(.el-table tr) {
  height: 70px;
  font-size: 15px;
}
:deep(.el-pagination) {
  margin-top: 30px;
  float: right;
}
:deep(.el-form) {
  .el-select {
    width: 180px;
  }
}
:deep(.el-dialog__title) {
  font-size: 22px;
}
:deep(.el-dialog) {
  padding: 22px 22px 60px;
  border-radius: 10px;
  .el-form {
    margin: 0 0 0 30px;
  }
  .el-form-item {
    margin-bottom: 24px;
    display: flex;
    align-items: center;
  }
  .el-textarea,
  .el-input {
    width: 540px;
    height: 50px;
  }
}
</style>