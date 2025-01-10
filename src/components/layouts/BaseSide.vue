<template>
  <el-container style="height: 100vh;">
    <!-- 侧边栏 -->
    <el-aside width="200px" class="sidebar">
      <div class="user-profile">
        <el-avatar
          :src="user.avatar"
          size="large"
          class="avatar"
        ></el-avatar>
        <div class="user-info">
          <h3>{{ user.nickname }}</h3>
          <p>{{ user.signature }}</p>
        </div>
      </div>
    </el-aside>
  </el-container>
</template>

<script>
export default {
  name: "UserSidebarWithVideo",
  data() {
    return {
      user: {
        avatar: "https://via.placeholder.com/150", // 替换为用户头像链接
        nickname: "John Doe",
        signature: "Stay positive and keep learning!",
      },
    };
  },
};
</script>

<style scoped>
.sidebar {
  background-color: #f5f5f5;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.user-profile {
  text-align: center;
  margin-bottom: 20px;
}

.user-profile .avatar {
  margin-bottom: 10px;
}

.user-info h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.user-info p {
  margin: 5px 0 0;
  font-size: 14px;
  color: #666;
}
</style>
