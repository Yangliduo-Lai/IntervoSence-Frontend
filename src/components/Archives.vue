<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axiosInstance from '~/utils/axiosInstance';
import { useRouter } from 'vue-router';

interface ArchiveItem {
  id: number;
  title: string;
  date: string;
}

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
}

const router = useRouter();
const archiveItems = ref<ArchiveItem[]>([]);

const fetchArchiveItems = async () => {
  try {
    const response = await axiosInstance.get<{ code: number; message: string; data: { total: number; items: BlogPost[] } }>('/blog/page', {
      params: {
        pageNum: 1,
        pageSize: 999 // 获取尽可能多的博客文章
      }
    });
    if (response.data.code === 0 && response.data.data.items) {
      // Filter out only published posts and sort by createdTime in descending order
      const sortedItems = response.data.data.items
        .filter(post => post.status === 'published')
        .sort((a, b) => new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime());
      archiveItems.value = sortedItems.map(post => ({
        id: post.blogId,
        title: post.title,
        date: new Date(post.createdTime).toISOString().split('T')[0],
      }));
    }
  } catch (error) {
    console.error('Error fetching archive items:', error);
  }
};

const goToBlog = (id: number) => {
  router.push({ path: '/blog', query: { blogId: id } });
};

onMounted(() => {
  fetchArchiveItems();
});
</script>

<template>
  <div class="archives-container">
    <h1>Archives</h1>
    <ul class="timeline">
      <li v-for="item in archiveItems" :key="item.id">
        <time>{{ item.date }}</time>
        <a @click.prevent="goToBlog(item.id)">{{ item.title }}</a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.archives-container {
  margin: 20px;
  padding: 20px;
}

.timeline {
  list-style: none;
  position: relative;
  padding-left: 20px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #ccc;
}

li {
  margin-bottom: 10px;
  padding-left: 20px;
}

time {
  display: block;
  font-size: 14px;
  color: #666;
}

a {
  color: #4A90E2;
  text-decoration: none;
  font-size: 20px;
  cursor: pointer;
}

a:hover {
  text-decoration: underline;
}
</style>