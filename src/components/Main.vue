<template>
  <div class="blog-content">
    <!-- 搜索栏和按钮 -->
    <div class="search-container" style="margin-bottom: 20px;">
      <el-input 
        v-model="searchQuery" 
        placeholder="Search blogs by title or concepts..." 
        prefix-icon="Search"
        class="search-input"
        @focus="onFocus"
        @blur="onBlur"
        style="flex-grow: 1;" 
      ></el-input>
      <el-button type="primary" :icon="Search" @click="performSearch">Search</el-button>
      <el-button v-if="isSearching" type="primary" :icon="Close" @click="cancelSearch">Cancel</el-button>
    </div>

    <!-- 博客卡片 -->
    <el-card
      v-for="post in filteredPosts"
      :key="post.blogId"
      class="post-card"
      :body-style="{ padding: '20px' }"
    >
      <h2>{{ post.title }}</h2>
      <p>{{ post.concepts }}...</p>
      <div style="display: flex; justify-content: space-between;">
        <el-button type="text" @click="goToBlog(post.blogId)">Read More</el-button>
        <el-button type="text" @click="toggleComplaintForm(post)">Complain</el-button>
      </div>

      <!-- 内联投诉表单 -->
      <transition name="fade">
        <div v-if="post.showComplaintForm" class="complaint-form">
          <el-form>
            <el-form-item label="Complaint Title">
              <el-input v-model="post.complaintTitle" placeholder="Enter complaint title"></el-input>
            </el-form-item>
            <el-form-item label="Complaint Content">
              <el-input type="textarea" v-model="post.complaintContent" placeholder="Enter complaint content"></el-input>
            </el-form-item>
            <div class="form-buttons">
              <el-button type="primary" @click="submitComplaint(post)">Submit</el-button>
              <el-button @click="toggleComplaintForm(post)">Cancel</el-button>
            </div>
          </el-form>
        </div>
      </transition>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted,computed} from 'vue';
import { ElMessage } from "element-plus";
import { useRouter } from 'vue-router';
import axiosInstance from '~/utils/axiosInstance';
import { Delete, Edit, Search, Share, Close } from '@element-plus/icons-vue'
interface BlogPost {
  blogId: number;
  title: string;
  concepts: string;
  content: string;
  authorId: number;
  views: number;
  status: string;
  createdTime: string;
  updatedTime: string;
  tagId: number;
  showComplaintForm?: boolean;
  complaintTitle?: string;
  complaintContent?: string;
}

const router = useRouter();
const posts = ref<BlogPost[]>([]);
  const originalPosts = ref<BlogPost[]>([]); // 保存原始博客列表
const searchQuery = ref('');
const isSearching = ref(false); // 跟踪是否正在进行搜索


const filteredPosts = computed(() => {
  return posts.value;
});

// 执行搜索的方法
const performSearch = async () => {
  if (searchQuery.value.trim()) {
    isSearching.value = true;
    await fetchBlogPosts(); // 调用 fetchBlogPosts 获取搜索结果
  }
};

// 取消搜索并显示所有博客
const cancelSearch = async () => {
  searchQuery.value = '';
  isSearching.value = false;
  await fetchBlogPosts(); // 重新获取所有博客
};

// 输入框聚焦时的行为
const onFocus = () => {
  console.log('Input focused');
};

// 输入框失焦时的行为
const onBlur = () => {
  console.log('Input blurred');
};


const goToBlog = (id: number) => {
  router.push({ path: '/blog', query: { blogId: id } });
};

const toggleComplaintForm = (post: BlogPost) => {
  // Toggle the visibility of the complaint form for the clicked post.
  post.showComplaintForm = !post.showComplaintForm;
  if (post.showComplaintForm) {
    post.complaintTitle = '';
    post.complaintContent = '';
  }
};

const submitComplaint = async (post: BlogPost) => {
  if (!post.complaintTitle?.trim() || !post.complaintContent?.trim()) {
    ElMessage.error('Please fill in all fields.');
    return;
  }

  const complaintData = {
    complaintTitle: post.complaintTitle,
    complaintContent: post.complaintContent,
    blogId: post.blogId,
    status: 'pending',
    type: 'blog'
  };

  try {
    const response = await axiosInstance.post('complaints/blog/add', complaintData);
    if (response.data.code === 0) {
      ElMessage.success('Complaint submitted successfully!');
      post.showComplaintForm = false;
    } else {
      ElMessage.error(`Failed to submit complaint: ${response.data.message}`);
    }
  } catch (error) {
    console.error('Error submitting complaint:', error);
    ElMessage.error('An error occurred while submitting the complaint.');
  }
};

const fetchBlogPosts = async () => {
  try {
    let response;
    if (searchQuery.value.trim()) {
      // 如果有搜索查询，则调用搜索接口
      response = await axiosInstance.get('/blog/search/sql', {
        params: {
          pageNum: 1,
          pageSize: 999,
          keyword: searchQuery.value.trim()
        }
      });
    } else {
      // 否则，调用原始的获取所有已发布博客的接口
      response = await axiosInstance.get('/blog/page/published', {
        params: {
          pageNum: 1,
          pageSize: 999
        }
      });
    }

    if (response.data.code === 0 && response.data.data.items) {
      originalPosts.value = response.data.data.items.map((post: any) => ({
        ...post,
        showComplaintForm: false
      }));
      posts.value = [...originalPosts.value];
    }
  } catch (error) {
    console.error('Error fetching blog posts:', error);
  }
};

onMounted(() => {
  fetchBlogPosts();
});
</script>

<style scoped>
/* Add your styles here */

.search-container {
  display: flex;
  align-items: center;
  width: 100%; /* 确保搜索栏占满父容器的宽度 */
}

.search-input {
  border-radius: 25px; /* 圆角 */
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1); /* 轻微阴影 */
}

.search-input:focus {
  border-color: #409eff;
  box-shadow: 0 0 8px rgba(64, 158, 255, 0.6);
}

.action-button {
  margin-left: 10px;
  width: 120px; /* 统一按钮宽度 */
  height: 40px; /* 统一按钮高度 */
  border-radius: 25px; /* 与输入框一致的圆角 */
  transition: background-color 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1); /* 轻微阴影 */
  background-color: #ecf5ff; /* 浅蓝色背景 */
  color: #409eff; /* 文字颜色 */
}

.action-button:hover {
  background-color: #d1eaff; /* 悬停时更浅的蓝色背景 */
  transform: scale(1.05); /* 悬停时稍微放大 */
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); /* 悬停时更明显的阴影 */
}

.search-button {
  background-color: #409eff;
  color: white;
}

.search-button:hover {
  background-color: #66b1ff;
  transform: scale(1.05); /* 悬停时稍微放大 */
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); /* 悬停时更明显的阴影 */
}

.cancel-button {
  background-color: #ecf5ff; /* 浅蓝色背景 */
  color: #409eff; /* 文字颜色 */
  border: 1px solid #409eff;
}

.cancel-button:hover {
  background-color: #d1eaff; /* 悬停时更浅的蓝色背景 */
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); /* 悬停时更明显的阴影 */
}

.fade-enter-active, .fade-leave-active {
  transition: opacity .3s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active in <2.1.8 */ {
  opacity: 0;
}

.complaint-form {
  margin-top: 15px;
  padding: 10px;
  border-top: 1px solid #e0e0e0;
  background-color: #f9f9f9;
}

.post-card {
  margin-bottom: 10px; /* 每篇文章下方留出更多空间 */
  border: 1px solid #e0e0e0; /* 更细微的边框颜色 */
  transition: box-shadow .3s, transform .3s; /* 添加阴影和轻微放大的动画效果 */
  cursor: pointer; /* 增加指针，提示可交互 */
  background-color: #fff; /* 设置背景色提高读取舒适度 */
  width: 100%; /* 缩小卡片宽度 */
}

p {
  color: #666; /* 文章摘要的颜色，略淡以区分标题 */
  font-size: 14px; /* 设置合适的字体大小提高可读性 */
}

.el-button {
  margin-left: 20px; /* 统一左侧边距 */
  color: #4A90E2; /* 按钮颜色与主题保持一致 */
}

.el-button:hover {
  color: #2a6fbd; /* 悬停时按钮颜色加深 */
}

.complaint-form {
  margin-top: 15px;
  padding: 10px;
  border-top: 1px solid #e0e0e0;
  background-color: #f9f9f9;
}

.form-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}

.form-buttons .el-button {
  width: 48%;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity .3s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active in <2.1.8 */ {
  opacity: 0;
}
</style>