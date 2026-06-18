<template>
  <div class="header">
    <div class="navBar">
      <div class="left">
        <img src="@/assets/images/indent-decrease.svg" class="indent" alt="" />
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>在线考试</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="right">
        <img src="@/assets/images/search.svg" class="search" alt="" />
        <img src="@/assets/images/fullscreen.svg" class="fullscreen" alt="" />
        <img src="@/assets/images/size.svg" class="size" alt="" />
        <img
          src="@/assets/images/personCenter.png"
          class="personCenter"
          alt=""
        />
      </div>
    </div>
    <div class="breadCrumb">
      <el-breadcrumb separator=" ">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>在线考试</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
  </div>
</template>

<script setup>
</script>

<style lang="scss" scoped>
.header {
  .navBar {
    height: 50px;
    background-color: #fff;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 38px 0 18px;
    .left {
      display: flex;
      align-items: center;
    }
    .right {
      display: flex;
      align-items: center;
    }
    img {
      width: 22px;
      height: 22px;
      margin: 0 6px;
      cursor: pointer;
    }
  }
  .breadCrumb {
    height: 34px;
    border-bottom: 1px solid #d8dce5;
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.12), 0 0 3px 0 rgba(0, 0, 0, 0.04);
    display: flex;
    align-items: center;
    padding: 0 24px;
  }
}
</style>