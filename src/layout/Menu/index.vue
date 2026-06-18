<template>
  <div class="menu">
    <el-row class="tac">
      <el-col :span="12">
        <el-menu
          :default-active="activePath"
          class="el-menu-vertical-demo"
          @open="handleOpen"
          @close="handleClose"
          @select="handleSelect"
          background-color="#2a2e3c"
          text-color="#fff"
          router
          unique-opened
          :collapse="collapse"
        >
          <h2 class="title">考试系统</h2>
          <div class="menuItems">
            <el-menu-item index="onlineExam">
              <el-icon><Promotion /></el-icon>
              <span>在线考试</span>
            </el-menu-item>
            <el-menu-item
              index="scoreManagement"
              v-if="getRole() == 1 || getRole() == 0"
            >
              <el-icon><Trophy /></el-icon>
              <span>成绩记录</span>
            </el-menu-item>
            <el-menu-item index="myGrade" v-else>
              <el-icon><Trophy /></el-icon>
              <span>我的成绩</span>
            </el-menu-item>
            <el-menu-item
              index="practiceText"
              v-if="getRole() == 2 || getRole() == 3"
            >
              <el-icon><CopyDocument /></el-icon>
              <span>模拟考试</span>
            </el-menu-item>
            <!-- <el-menu-item index="1">
              <el-icon><Trophy /></el-icon>
              <span>日常练习</span>
            </el-menu-item> -->
            <el-sub-menu index="1" v-if="getRole() == 2 || getRole() == 3">
              <template #title>
                <el-icon><Notebook /></el-icon>
                <span>日常练习</span>
              </template>
              <el-menu-item
                index="sequentialExercise"
                @click="closeFun('sequentialExercise')"
                :default-openeds="['questionTran']"
                >顺序练习</el-menu-item
              >
              <el-menu-item
                index="questionTran"
                @click="closeFun('questionTran')"
                >题型专训</el-menu-item
              >
              <el-menu-item
                index="randomExercise"
                @click="closeFun('randomExercise')"
                >随机练习</el-menu-item
              >
            </el-sub-menu>
            <el-menu-item
              index="textManage"
              v-if="getRole() == 1 || getRole() == 0"
            >
              <el-icon><SetUp /></el-icon>
              <span>习题管理</span>
            </el-menu-item>
            <el-menu-item
              index="userManage"
              v-if="getRole() == 1 || getRole() == 0"
            >
              <el-icon><UserFilled /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
          </div>
          <div class="right">
            <!-- 昵称 -->
            <div class="nickName">{{ nickName }}</div>
            <el-dropdown>
              <span class="el-dropdown-link">
                <img src="@/assets/images/port.png" class="portImg" alt="" />
                <el-icon class="el-icon--right">
                  <CaretBottom />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="lookDetail"
                    >个人资料</el-dropdown-item
                  >
                  <el-dropdown-item divided @click="isExit"
                    >退出登录</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-menu>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { CaretBottom } from "@element-plus/icons-vue";
import { ElMessageBox } from "element-plus";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { store } from "@/store/index.js";
import { getRole } from "@/utils/role.js";
import { ref } from "vue";

const $Store = store();
const { activePath } = storeToRefs($Store);
const route = useRouter();

let collapse = ref(false);

// 昵称
let nickName = JSON.parse(localStorage.getItem("userInfo"))
  ? JSON.parse(localStorage.getItem("userInfo")).name
  : "无";

// 菜单激活的路由
const isExit = () => {
  ElMessageBox.confirm("确定要退出账号吗?", "退出账号", {
    customClass: "my-custom-message-box",
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    center: true,
  })
    .then(() => {
      activePath.value = "onlineExam";
      localStorage.clear();
      route.push("/");
    })
    .catch(() => {});
};

const lookDetail = () => {
  route.push("/personData");
};

const handleOpen = (key, keyPath) => {
  if (getRole() == 2 || getRole() == 3) {
    collapse.value = true;
    const arrowElement = document.querySelector(".el-sub-menu__icon-arrow");
    if (arrowElement) {
      arrowElement.style.marginRight = "-18px";
    }
    activePath.value = key;
  }
};

const handleClose = (key, keyPath) => {};

const closeFun = (index) => {
  try {
    // 安全地移除 is-opened 类
    const openedElement = document.querySelector(".is-opened");
    if (openedElement) {
      openedElement.classList.remove("is-opened");
    }

    // 触发路由导航 - 关键修复
    activePath.value = index;

    // ✅ 使用名称导航，更适合哈希模式
    route.push({ name: index }).catch((err) => {
      console.warn("⚠️ 路由导航警告:", err.message);
      // 如果名称导航失败，尝试路径导航
      route.push(index).catch((err2) => {
        console.error("❌ 路由导航彻底失败:", err2);
        // 最后尝试强制刷新哈希
        window.location.hash = `#/${index}`;
      });
    });
  } catch (error) {
    console.error("❌ 菜单项点击处理错误:", error);
    // 即使出错也尝试导航
    activePath.value = index;
    // 直接使用哈希导航作为最后手段
    window.location.hash = `#/${index}`;
  }
};

const handleSelect = (index) => {
  activePath.value = index;

  // ✅ 优先使用名称导航，更适合哈希模式
  route.push({ name: index }).catch((err) => {
    console.warn("⚠️ 路由名称导航警告:", err.message);
    // 备用方案：使用路径
    route.push(index).catch((err2) => {
      console.error("❌ 备用路由也失败了:", err2);
      // 最后尝试直接修改哈希
      window.location.hash = `#/${index}`;
    });
  });
};
</script>

<style lang="scss" scoped>
.menu {
  .title {
    color: rgba(255, 255, 255, 0.9);
    text-align: center;
    padding: 14px 0 8px;
  }
  .menuItems {
    display: flex;
  }
  .el-dropdown {
    height: 34px;
    color: #fff;
    .portImg {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      margin-right: -4px;
    }
  }
  .right {
    display: flex;
    align-items: center;
    color: #fff;
    .nickName {
      margin-right: 14px;
    }
  }
}
.el-menu {
  height: 60px;
  display: flex;
  padding: 0 16% 0 10%;
  width: 100vw;
}
.el-menu-vertical-demo {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.example-showcase .el-dropdown-link {
  cursor: pointer;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
}

:deep(.el-sub-menu .el-menu) {
  position: absolute;
  z-index: 999;
  width: 128px;
  --el-menu-text-color: #000 !important;
  --el-menu-hover-text-color: #fff !important;
  --el-menu-bg-color: #f0f0f0 !important;
  --el-menu-hover-bg-color: #fff !important;
  border: 1px solid #eee;
  border-radius: 4px;
}
:deep(.el-menu-item *) {
  font-size: 16px;
}
</style>