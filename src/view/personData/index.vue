<template>
  <div class="personData">
    <div class="left">
      <div class="title">个人资料</div>
      <div class="content">
        <div class="circleContent">
          <div class="bg">
            <div class="welcom">
              <p>欢迎</p>
              <span>{{ userInfo.name }}</span>
            </div>
          </div>
        </div>
        <div class="text">
          <p style="margin-bottom: 4px">{{ userInfo.unit }}</p>
          <span v-if="userInfo.userType == 1">管理员</span>
          <span v-else-if="userInfo.userType == 2">辅警</span>
          <span v-else-if="userInfo.userType == 3">民警</span>
        </div>
      </div>
    </div>
    <div class="right">
      <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
        <el-tab-pane label="修改资料" name="first">
          <el-form
            :model="formData"
            label-width="80px"
            ref="ruleFormRef"
            :rules="rules"
          >
            <el-form-item label="姓名">
              <el-input v-model="formData.name" disabled />
            </el-form-item>
            <el-form-item label="身份证号" v-if="formData.userType != 1">
              <el-input v-model="formData.idCard" disabled />
            </el-form-item>
            <el-form-item label="单位" v-if="formData.userType != 1">
              <el-input v-model="formData.unit" disabled />
            </el-form-item>
            <el-form-item label="性别" v-if="formData.userType != 1">
              <el-input v-model="formData.sex" disabled />
            </el-form-item>
            <el-form-item label="电话号码" prop="tell">
              <el-input
                v-model="formData.tell"
                type="text"
                placeholder="请输入电话号码"
                disabled
              />
            </el-form-item>
            <el-form-item label="原密码" prop="password">
              <el-input
                v-model="formData.password"
                placeholder="请输入原密码"
                type="password"
              />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="formData.newPassword"
                placeholder="请输入新密码"
                type="password"
              />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPsd">
              <el-input
                v-model="formData.confirmPsd"
                placeholder="请输入确认密码"
                type="password"
              />
            </el-form-item>
          </el-form>
          <el-button type="primary" @click="editFun(ruleFormRef)"
            >修改密码</el-button
          >
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useRouter } from "vue-router";
import { modifyPsd } from "@/api/userApi.js";

const route = useRouter();

const activeName = ref("first");
let userInfo = reactive(JSON.parse(localStorage.getItem("userInfo")));
const ruleFormRef = ref();

const { name, sex, unit, idCard, tell, userType } = JSON.parse(
  localStorage.getItem("userInfo")
);

let formData = reactive({
  name,
  sex,
  unit,
  idCard,
  tell,
  userType,
  password: "",
  newPassword: "",
  confirmPsd: "",
});

const validatePassword = (rule, value, callback) => {
  if (value === "") {
    callback(new Error("请再次输入密码"));
  } else if (value !== formData.newPassword) {
    callback(new Error("两次输入密码不一致!"));
  } else {
    callback();
  }
};

const rules = {
  tell: [
    {
      required: true,
      message: "请输入用户名",
      trigger: "blur",
    },
  ],
  password: [
    {
      required: true,
      message: "请输入原密码",
      trigger: "blur",
    },
  ],
  newPassword: [
    {
      required: true,
      message: "请输入新密码",
      trigger: "blur",
    },
  ],
  confirmPsd: [
    { required: true, validator: validatePassword, trigger: "blur" },
  ],
};

const handleClick = (tab, event) => {};

// 修改成功
const editFun = async (formEl) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      const res = await modifyPsd(formData);
      if (res.code == 200) {
        ElMessageBox.alert("修改成功！请重新登录", "提示", {
          confirmButtonText: "确定",
          type: "success",
          callback: () => {
            route.push("/login");
          },
        });
      } else {
        ElMessage({
          showClose: true,
          message: res.msg,
          duration: 2000,
          type: "error",
        });
      }
    }
  });
};
</script>

<style lang="scss" scoped>
.personData {
  display: flex;
  .left {
    width: 28%;
    margin-right: 2%;
    height: 310px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    .title {
      height: 54px;
      line-height: 54px;
      border-bottom: 1px solid #eee;
      padding: 0 22px;
      font-size: 20px;
    }
    .content {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      padding: 30px 0;
      .circleContent {
        .bg {
          width: 134px;
          height: 134px;
          border: 6px solid #f2f2f2;
          border-radius: 50%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          .welcom {
            text-align: center;
            p {
              font-size: 18px;
              margin-bottom: 2px;
            }
          }
        }
      }
      .text {
        text-align: center;
        p {
          margin: 20px 0 0;
          font-weight: bold;
        }
      }
    }
  }
  .right {
    flex: 1;
    min-height: 380px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    padding: 26px 20px 32px;
    .ipts {
      margin: 10px 10px 18px;
      p {
        font-weight: bold;
      }
      input {
        width: 90%;
        height: 36px;
        border: 1px solid #ccc;
        margin: 8px 0;
        border-radius: 4px;
        text-indent: 1em;
        outline: none;
      }
    }
    .el-button {
      width: 108px;
      height: 42px;
      font-size: 18px;
      margin-left: 78px;
    }
  }
}
:deep(.demo-tabs > .el-tabs__content) {
  // padding: 32px;
  color: #6b778c;
  font-size: 18px;
}
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
:deep .avatar-uploader .el-upload:hover {
  border-color: #409eff;
}
:deep .avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}
:deep .avatar {
  width: 178px;
  height: 178px;
  display: block;
}
:deep .el-tabs__header {
  margin: 0;
}
:deep .el-input {
  width: 360px;
  height: 40px;
}
:deep .el-form-item {
  display: flex;
  align-items: center;
  margin: 30px 0;
}
</style>