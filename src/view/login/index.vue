<template>
    <div class="login">
      <div class="loginWindows">
        <div class="title">在线考试系统</div>
        <el-tabs v-model="activeName" class="demo-tabs">
          <el-tab-pane label="用户登录" name="first">
            <el-form :model="formData" ref="ruleFormRef" :rules="rules">
              <el-form-item prop="account">
                <el-input
                  v-model="formData.account"
                  placeholder="请输入您的账号"
                  prefix-icon="user"
                  @keyup.enter="submitForm(ruleFormRef)"
                />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  type="password"
                  v-model="formData.password"
                  placeholder="请输入您的密码"
                  prefix-icon="lock"
                  @keyup.enter="submitForm(ruleFormRef)"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="submitForm(ruleFormRef)"
                  >登录</el-button
                >
              </el-form-item>
            </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div class="browserVersion">技术支持：重庆奇梦达科技有限公司</div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { getMessage } from "@/api/userApi.js";
import { storeToRefs } from "pinia";
import { store } from "@/store/index.js";
import { setRole } from "@/utils/role.js";

const $Store = store();
const { activePath } = storeToRefs($Store);

const route = useRouter();

const formData = reactive({
  account: JSON.parse(localStorage.getItem("userInfo"))
    ? JSON.parse(localStorage.getItem("userInfo")).idCard
    : "",
  password: "",
});
const ruleFormRef = ref();

const rules = reactive({
  account: [
    {
      required: true,
      trigger: "blur",
      message: "请输入账号",
    },
  ],
  password: [
    {
      required: true,
      message: "请输入密码",
      trigger: "blur",
    },
  ],
});

const activeName = ref("first");

const submitForm = async (ruleFormRef) => {
  if (!ruleFormRef) return;
  await ruleFormRef.validate(async (valid) => {
    if (valid) {
      const res = await getMessage({
        idCard: formData.account,
        password: formData.password,
      });

      if (res.success) {
        // ✅ 关键修复：登录成功时立即清除所有旧数据
        // 这解决了公安网上的问题：多用户共享、加载不出来、"不是第一次考试"错误、获取不到times
        console.log("🧹 登录成功，清除旧的考试数据...");
        
        // 清除所有考试相关的 localStorage 数据
        localStorage.removeItem("times");
        localStorage.removeItem("examPaperData");
        localStorage.removeItem("currentQuestion");
        localStorage.removeItem("answers");
        
        // 清除 sessionStorage
        sessionStorage.clear();
         // 重置 Pinia Store 所有考试数据
         $Store.examPaperData = null;
        $Store.examDetailData = null;
        $Store.practiceDetailData = null;
        $Store.editRowData = null;
        $Store.practiceTextData = null;
        $Store.startTextData = null;
        
        ElMessage({
          message: "登录成功",
          type: "success",
        });
        
        // 保存新用户信息
        localStorage.setItem("token", res.data.token);
        setRole(res.data.user.userType);
        localStorage.setItem("userInfo", JSON.stringify(res.data.user));
        route.push({ name: "onlineExam" });
      } else {
        ElMessage({
            message: res.msg,
          type: "error",
        });
      }
    }
  });
  activePath.value = "onlineExam";
};
</script>

<style lang="scss" scoped>
.login {
  height: 100vh;
  background: url("@/assets/images/loginBg.png") no-repeat center;
  background-size: 100% 100%;
  position: relative;

  .loginWindows {
    width: 440px;
    height: 406px;
    border: 1px solid #eee;
    background-color: rgb(255, 255, 255);
    position: absolute;
    top: 0;
    bottom: 0;
    right: 0;
    left: 0;
    margin: auto;
    border-radius: 10px;
    padding: 28px 38px;

    .title {
      font-size: 32px;
      color: #000000d9;
      text-align: center;
      font-weight: bold;
      letter-spacing: 3px;
      margin-bottom: 16px;
    }
}
  .browserVersion {
    color: #fff;
    position: fixed;
    bottom: 20px;
    width: 100%;
    text-align: center;
    font-size: 18px;
  }
}

.el-input {
  height: 40px;
  margin-bottom: 2px;
}

.el-form {
  margin-top: 16px;
}

.el-form-item {
  margin-bottom:30px;
}

.el-button {
  width: 100%;
  height: 38px;
  font-size: 16px;
  letter-spacing: 8px;
}
</style>
