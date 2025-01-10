<template>
  <el-container style="height: 100vh; display: flex; flex-direction: column;">
    <!-- 顶部标题和返回按钮 -->
    <el-header style="display: flex; align-items: center; padding: 10px; background-color: #3a8ee6; color: #fff; border-bottom: 1px solid #ddd;">
      <el-button
        type="primary"
        icon="el-icon-arrow-left"
        size="mini"
        style="margin-right: 10px; background-color: #fff; color: #3a8ee6;"
        @click="goBack"
      >
        Back
      </el-button>
      <h2 style="margin: 0; font-size: 18px;">Technical Interview: Problem-Solving and Algorithm Challenges</h2>
    </el-header>

    <!-- 视频展示 -->
    <div style="flex: 0 0 auto; padding: 10px; background-color: #f5f5f5; text-align: center;">
      <video 
        controls 
        style="width: 80%; max-height: 200px; border: 1px solid #ccc; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>

    <!-- 主体内容 -->
    <el-main class="main-side" style="flex: 1 1 auto; overflow-y: auto;">
      <div class="conversation">
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="message"
          :class="{ user: message.role === 'user', bot: message.role === 'chatbot' }"
        >
          <p class="timestamp">
            {{ message.time }}s
            <el-tag
              v-if="message.role === 'user'"
              type="success"
              class="mood-tag"
            >
              {{ evaluation.emotion }}
            </el-tag>
          </p>
          <p class="text">
            {{ message.role === 'user' ? 'User:' : 'ChatGPT:' }} {{ message.text }}
          </p>
          <div v-if="message.role === 'user'" class="evaluation">
            <p>User's Response Rating: {{ evaluation.rating }}</p>
          </div>
        </div>
      </div>
    </el-main>
  </el-container>
</template>

<script>
export default {
  name: "MainSide",
  data() {
    return {
      messages: [
        { time: 5, role: "user", text: "Hello, I am ready for the interview." },
        { time: 15, role: "chatbot", text: "Great! Let’s begin. Why do you want this job?" },
      ],
      evaluation: {
        rating: "Excellent",
        emotion: "Confident",
      },
    };
  },
  mounted() {
    this.simulateMessages();
  },
  methods: {
    simulateMessages() {
      let timer = 0;
      this.messages.forEach((message, index) => {
        setTimeout(() => {
          this.$set(this.messages, index, message);
        }, message.time * 1000);
      });
    },
    goBack() {
      this.$router.push("/video");
    },
  },
};
</script>

<style scoped>
.main-side {
  height: 100%;
  padding: 20px;
  background-color: #f9f9f9;
  display: flex;
  flex-direction: column;
  flex: 1;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.conversation {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 20px;
}

.message {
  margin-bottom: 15px;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.message.user {
  background-color: #e6f7ff;
  text-align: left;
  border-left: 4px solid #91d5ff;
}

.message.bot {
  background-color: #f6ffed;
  text-align: right;
  border-right: 4px solid #b7eb8f;
}

.timestamp {
  font-size: 12px;
  color: #666;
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
  font-size: 16px;
  color: #333;
  line-height: 1.5;
}

.evaluation {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #ddd;
  font-size: 14px;
  color: #555;
}
</style>
