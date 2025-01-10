<template>
  <el-container style="height: 100vh; overflow: hidden;">
    <!-- 左侧边栏 -->
    <el-aside width="250px" class="app-sidebar">
      <BaseSide />
    </el-aside>

    <!-- 主体内容 -->
    <el-main class="main-side-scrollable">
      <RouterView></RouterView>
    </el-main>
  </el-container>
</template>

<script setup name="App">
  import { RouterView,RouterLink } from 'vue-router'
  import BaseSide from './components/layouts/BaseSide.vue';
</script>

<style scoped>
.app-sidebar {
  background-color: #f9f9f9;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
}

.el-container {
  display: flex;
  flex-direction: row;
  flex: 1;
}

.main-side-scrollable {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
}

.conversation {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 20px;
}

.message {
  margin-bottom: 15px;
  padding: 10px;
  border-radius: 5px;
}

.message.user {
  background-color: #e6f7ff;
  text-align: left;
}

.message.bot {
  background-color: #f6ffed;
  text-align: right;
}

.timestamp {
  font-size: 12px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mood-tag {
  border-radius: 50%;
  padding: 5px 10px;
  font-size: 12px;
}

.text {
  margin: 5px 0 0;
  font-size: 14px;
  color: #333;
}

.evaluation {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #ddd;
}
</style>
