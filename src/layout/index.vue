<template>
  <!-- <div class="common-layout">
    <el-container>
      <el-aside width="200px">
        <Menu></Menu>
      </el-aside>
      <el-container>
        <el-header>
          <Header></Header>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div> -->
  <div class="common-layout">
    <el-container>
      <el-header>
        <Menu></Menu>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import Menu from "./Menu/index.vue";
import Header from "./Header/index.vue";
</script>

<style lang="scss" scoped>
.el-header {
  padding: 0;
  --el-header-height: unset;
}
.el-main {
  padding: 20px;
  width: 1200px;
  margin: 0 auto;
}
</style>