<template>
  <el-container>
    <el-header style="background-color: #3a8ee6; padding: 17px; text-align: center; color: #fff;">
      <h2 style="margin: 0; font-size: 20px;">Video List</h2>
    </el-header>
    <el-main style="padding: 20px; background-color: #f9f9f9;">
      <el-row :gutter="20">
        <el-col :span="8" v-for="video in videos" :key="video.id">
          <el-card
            class="video-card"
            :body-style="{ padding: '20px' }"
            @click="navigateToVideo(video.id)"
          >
            <div class="video-info">
              <h3>{{ video.title }}</h3>
              <p>Created Time: {{ video.createdTime }}</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-main>
  </el-container>
</template>

<script>
export default {
  name: "VideoList",
  data() {
    return {
      videos: [
        { id: 1, title: "Technical Interview: Problem-Solving and Algorithm Challenges", createdTime: "2025-01-01" },
        { id: 2, title: "Coding Interview: Live Programming on Data Structures and Algorithms", createdTime: "2025-01-05" },
      ],
    };
  },
  methods: {
    navigateToVideo(videoId) {
      this.$router.push({ path: "/videoinfo", query: { id: videoId } });
    },
  },
};
</script>

<style scoped>
.video-card {
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  background-color: #fff;
  overflow: hidden;
}

.video-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 10px rgba(0, 0, 0, 0.15);
}

.video-info h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  text-align: center;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.video-info p {
  margin: 10px 0 0;
  font-size: 14px;
  color: #666;
  text-align: center;
}

.el-header {
  border-bottom: 1px solid #ddd;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
