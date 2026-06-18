<template>
  <div class="userManage">
    <el-form :inline="true" :model="formData" class="demo-form-inline">
      <el-form-item label="电话">
        <el-input
          v-model="formData.tell"
          placeholder="请输入"
          @input="getTabelData()"
        />
      </el-form-item>
      <el-form-item label="身份证号码">
        <el-input
          v-model="formData.idCard"
          placeholder="请输入"
          @input="getTabelData()"
        />
      </el-form-item>
      <el-form-item label="姓名">
        <el-input
          v-model="formData.name"
          placeholder="请输入"
          @input="getTabelData()"
        />
      </el-form-item>
      <el-form-item label="单位">
        <el-input
          v-model="formData.unit"
          placeholder="请输入"
          @input="getTabelData()"
        />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="formData.status" @change="getTabelData()">
          <el-option label="请选择" value="" />
          <el-option label="启用" value="0" />
          <el-option label="失效" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="用户类型">
        <el-select v-model="formData.userType" @change="getTabelData()">
          <el-option label="请选择" value="" />
          <el-option label="管理员" value="1" v-if="userInfoType != 1" />
          <el-option label="辅警" value="2" />
          <el-option label="民警" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="addAccount" style="float: right">
          <el-icon size="16">
            <Plus />
          </el-icon>
          添加</el-button
        >
      </el-form-item>
      <el-form-item>
        <el-button type="primary" style="float: right" @click="downTemplate()">
          <el-icon size="16">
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
          <el-icon size="16">
            <Download />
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
    <el-table
      ref="multipleTableRef"
      border
      :data="tableData"
      style="width: 100%"
    >
      <el-table-column prop="idCard" label="身份证号码" width="178" />
      <el-table-column prop="name" label="姓名" width="80px" />
      <el-table-column prop="sex" label="性别" width="80px" />
      <el-table-column prop="tell" label="电话号码" />
      <el-table-column prop="unit" label="单位" />
      <el-table-column prop="userType" label="用户类型" width="110">
        <template #default="scoped">
          <p v-if="scoped.row.userType == 0">超级管理员</p>
          <p v-else-if="scoped.row.userType == 1">管理员</p>
          <p v-else-if="scoped.row.userType == 2">辅警</p>
          <p v-else-if="scoped.row.userType == 3">民警</p>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100px">
        <template #default="scoped">
          <p
            :style="{
              color:
                scoped.row.status == 1 || scoped.row.status === true
                  ? 'red'
                  : '',
            }"
          >
            {{
              scoped.row.status == 1 || scoped.row.status == true
                ? "失效"
                : "启用"
            }}
          </p>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280px">
        <template #default="scoped">
          <el-button type="primary" @click="editAccount(scoped.row)">
            <el-icon> <Edit /> </el-icon>修改</el-button
          >
          <el-popconfirm
            confirm-button-text="确定"
            cancel-button-text="取消"
            icon-color="#626AEF"
            title="确定删除该账号吗?"
            width="220px"
            @confirm="deleteFun(scoped.row)"
          >
            <template #reference>
              <el-button type="danger">
                <el-icon> <Delete /> </el-icon>删除</el-button
              >
            </template>
          </el-popconfirm>
          <el-switch
            v-model="scoped.row.isOpen"
            class="ml-2"
            style="--el-switch-on-color: #13ce66"
            @change="changeValue(scoped.row)"
          />
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      :currentPage="pageNum"
      :page-size="pageSize"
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
      width="578px"
      :before-close="handleClose"
    >
      <el-form
        :model="dialogFormData"
        ref="ruleFormRef"
        label-width="80px"
        :rules="rules"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="dialogFormData.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="电话号码" prop="tell">
          <el-input
            v-model="dialogFormData.tell"
            placeholder="请输入电话号码"
          />
        </el-form-item>
        <el-form-item label="身份证号" prop="idCard">
          <el-input
            v-model="dialogFormData.idCard"
            placeholder="请输入身份证号码"
          />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="dialogFormData.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="性别">
          <el-select v-model="dialogFormData.sex">
            <el-option label="请选择" value="" />
            <el-option label="男" value="男" />
            <el-option label="女" value="女" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="dialogFormData.status">
            <el-option label="请选择" value="" />
            <el-option label="启用" value="0" />
            <el-option label="失效" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="用户类型">
          <el-select v-model="dialogFormData.userType">
            <el-option label="请选择" value="" />
            <el-option label="管理员" :value="1" v-if="userInfoType != 1" />
            <el-option label="辅警" :value="2" />
            <el-option label="民警" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="密码">
          <el-input
            v-model="dialogFormData.password"
            placeholder="请输入密码"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="submit(ruleFormRef)"
            >确定</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { Plus } from "@element-plus/icons";
import {
  getPolicesByPage,
  startOrStopPoliceStatus,
  deletePoliceByManager,
  saveOrModifyPoliceByManager,
  downloadExcelTemplate,
  importUser,
  exportAllUser,
} from "@/api/userApi.js";
import { ElMessage } from "element-plus";
import * as XLSX from "xlsx";

const tableData = ref([]);
const ruleFormRef = ref();
const formData = ref({
  tell: "",
  idCard: "",
  name: "",
  unit: "",
  status: "",
  userType: "",
});
let pageNum = ref(1);
let pageSize = ref(10);
let total = ref(0);

const title = ref("");
const editId = ref("");
const dialogVisible = ref(false);
const dialogFormData = ref({
  name: "",
  tell: "",
  idCard: "",
  unit: "",
  sex: "",
  status: "",
  userType: "",
  password: "",
});

let userInfoType = ref("");

const rules = reactive({
  name: [
    {
      required: true,
      trigger: "blur",
      message: "请输入姓名",
    },
  ],
  tell: [
    {
      required: true,
      trigger: "blur",
      message: "请输入电话号码",
    },
    {
      pattern:
        /^(?:(?:\+?1\s*(?:[.-]\s*)?)?(?:\(\s*([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9])\s*\)|([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9]))\s*(?:[.-]\s*)?)?([2-9]1[02-9]|[2-9][02-9]1|[2-9][02-9]{2})\s*(?:[.-]\s*)?([0-9]{4})(?:\s*(?:#|x\.?|ext\.?|extension)\s*(\d+))?$/,
      trigger: "blur",
      message: "请输入有效的电话号码",
    },
  ],
  idCard: [
    {
      required: true,
      trigger: "blur",
      message: "请输入身份证号码",
    },
    {
      pattern:
        /^([1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}[\dXx])$/,
      trigger: "blur",
      message: "请输入有效的身份证号码",
    },
  ],
  unit: [
    {
      required: true,
      trigger: "blur",
      message: "请输入单位",
    },
  ],
});

// 添加账号
const addAccount = () => {
  dialogVisible.value = true;
  title.value = "添加用户";
}; // 修改账号

const editAccount = (row) => {
  // 深拷贝当前用户的信息
  dialogFormData.value = JSON.parse(JSON.stringify(row));
  dialogFormData.value.status = dialogFormData.value.status ? "1" : "0";
  dialogVisible.value = true;
  title.value = "修改用户";
};

// 添加或修改账号
const submit = async (ruleFormRef) => {
  if (!ruleFormRef) return;
  await ruleFormRef.validate(async (valid) => {
    if (valid) {
      const params = {
        ...dialogFormData.value,
      };

      const res = await saveOrModifyPoliceByManager(params);
      if (res.code == 200) {
        if (title.value == "修改用户") {
          ElMessage({
            message: "修改用户信息成功！",
            type: "success",
          });
        } else {
          ElMessage({
            message: "添加用户成功！",
            type: "success",
          });
        }
      }

      // 清空表单数据
      dialogFormData.value = {};
      // 刷新表格数据
      getTabelData();
      // 关闭弹窗
      dialogVisible.value = false;
    }
  });
};

// 启用暂停切换
const changeValue = async (row) => {
  const params = new FormData();
  params.append("status", row.status ? 0 : 1);
  params.append("userId", row.id);
  const res = await startOrStopPoliceStatus(params);
  if (res.code == 200) {
    ElMessage({
      message: "启动或暂停账号成功！",
      type: "success",
    });
    // 更新数据
    getTabelData();
  }
};

// 删除账号
const deleteFun = async (row) => {
  let params = new FormData();
  params.append("userId", row.id);
  const res = await deletePoliceByManager(params);
  if (res.code == 200) {
    ElMessage({
      message: "删除成功！",
      type: "success",
    });
    getTabelData();
  }
};

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false;
  dialogFormData.value = {};
};

// 获取到数据
const getTabelData = async () => {
  const res = await getPolicesByPage({
    ...formData.value,
    pageNum: pageNum.value,
    pageSize: pageSize.value,
  });
  if (res.code == 200) {
    tableData.value = res.data.records.map((item) => {
      item.status = item.status ? true : false;
      item.isOpen = item.status ? false : true;
      return item;
    });
    total.value = res.data.total;
  }
};

// 下载用户信息
const downloadExcel = async () => {
  console.log("下载用户信息");
  const params = {
    tell: "",
    idCard: "",
    name: "",
    sex: "",
    unit: "",
    status: 0,
    userType: null,
    pageNum: 0,
    pageSize: 0,
  };
  const res = await exportAllUser(params);

  // 生成地址
  const url = window.URL.createObjectURL(res);
  // 创建标签a
  let a = document.createElement("a");
  // 设置隐藏
  a.style.display = "none";
  // 给a标签地址
  a.href = url;
  // 设置属性download和值
  a.setAttribute("download", `用户信息表.xlsx`);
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

// 下载模板
const downTemplate = async () => {
  const res = await downloadExcelTemplate();

  // 生成地址
  const url = window.URL.createObjectURL(res);
  // 创建标签a
  let a = document.createElement("a");
  // 设置隐藏
  a.style.display = "none";
  // 给a标签地址
  a.href = url;
  // 设置属性download和值
  a.setAttribute("download", `用户管理模板下载.xlsx`);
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

const file = ref(null);

const openFileSelector = () => {
  document.getElementById("fileInput").click();
};

const handleFileChange = async (event) => {
  file.value = event.target.files[0];
  const formData = new FormData();
  formData.append("file", file.value);
  const res = await importUser(formData);
  if (res.code != 200) {
    ElMessage({
      message: res.msg,
      type: "error",
    });
  } else {
    if (res.data.length == 0) {
      ElMessage({
        message: "导入用户成功",
        type: "success",
      });
      getTabelData();
    } else {
      ElMessage({
        message: `第${res.data[0].rowNum}行中，${res.data[0].rowTips}`,
        type: "warning",
      });
    }
  }
};

const importusersFun = async () => {
  if (!file.value) {
    ElMessage({
      message: "请选择一个文件",
      type: "warning",
    });
    return;
  }
  const formData = new FormData();
  formData.append("file", file.value);

  try {
    const response = await axios.post("/api/user/importExcel", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: "Bearer your-token", // 如果需要认证
      },
    });
    ElMessage({
      message: "文件上传成功",
      type: "success",
    });
  } catch (error) {
    ElMessage({
      message: "文件上传失败",
      type: "error",
    });
  }
};

const handleSizeChange = (val) => {
  pageSize.value = val;
  getTabelData();
};

const handleCurrentChange = (val) => {
  pageNum.value = val;
  getTabelData();
};

onMounted(() => {
  userInfoType.value = JSON.parse(localStorage.getItem("userInfo")).userType;
  getTabelData();
});
</script>

<style lang="scss" scoped>
.userManage {
}
:deep(.el-dialog) {
  border-radius: 10px;
  padding: 24px 44px;
  .el-form-item {
    margin: 0 0 28px 50px;
  }
  .el-input,
  .el-select__wrapper {
    width: 300px !important;
    height: 38px;
  }
  .el-dialog__title {
    font-size: 22px;
  }
}
:deep(.el-select) {
  width: 192px;
}
:deep(.el-table td.el-table__cell),
:deep(.el-table th.el-table__cell.is-leaf) {
  text-align: center;
}
:deep(.el-table--border th.el-table__cell) {
  background-color: #f2f3f4;
}
:deep(.el-table tr) {
  height: 56px;
}
:deep(.el-pagination) {
  margin: 28px 0 0 0;
  float: right;
}
:deep(.el-icon) {
  margin-right: 4px;
}
:deep(.el-switch) {
  margin: 0 0 0 14px;
}
</style>