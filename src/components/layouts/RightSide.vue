<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue';
import axiosInstance from '~/utils/axiosInstance';
import { useRouter } from 'vue-router';

interface BlogPost {
  blogId: number;
  title: string;
  updatedTime: string;
  status: string;
  tagId: number; // 每个博客有一个tagId
}

interface Tag {
  tagId: number;
  tagName: string;
}

const input = ref('');
const recentBlogPosts = ref<BlogPost[]>([]);
const tagsMap = ref<Record<number, Tag>>({});
const router = useRouter(); // 引入路由

// 直接使用 trendingTags
const trendingTags = computed(() => {
  const tagCounts: Record<string, number> = {};

  Object.values(tagsMap.value).forEach(tag => {
    tagCounts[tag.tagName] = 0;
  });

  recentBlogPosts.value.forEach(post => {
    const tag = tagsMap.value[post.tagId]?.tagName;
    if (tag) {
      tagCounts[tag]++;
    }
  });

  return Object.entries(tagCounts)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5)
    .map(([tag]) => tag);
});

let updateInterval: number | undefined;

onMounted(async () => {
  await fetchRecentBlogPosts();
  console.log('Tags Map:', tagsMap.value); // Debugging statement

  // 设置定时器，每两分钟请求一次更新
  updateInterval = window.setInterval(fetchRecentBlogPosts, 60000) as unknown as number;
});

onUnmounted(() => {
  // 清除定时器以避免内存泄漏
  if (updateInterval !== undefined) {
    clearInterval(updateInterval);
  }
});

// Fetch tags for the given tagIds and store them in tagsMap
const fetchTags = async (tagIds: number[]) => {
  const uniqueTagIds = [...new Set(tagIds)];
  await Promise.allSettled(uniqueTagIds.map(async (tagId) => {
    if (!(tagId in tagsMap.value)) {
      try {
        const response = await axiosInstance.get<{ code: number; message: string; data: Tag }>(`/tag/detail`, {
          params: { tagId }
        });
        if (response.data.code === 0 && response.data.data) {
          tagsMap.value[tagId] = response.data.data;
        }
      } catch (error) {
        console.error(`Error fetching tag ${tagId}:`, error);
      }
    }
  }));
};

const fetchRecentBlogPosts = async () => {
  try {
    const response = await axiosInstance.get<{ code: number; message: string; data: { total: number; items: BlogPost[] } }>('/blog/page/published', {
      params: {
        pageNum: 1,
        pageSize: 999 // 获取尽可能多的博客文章
      }
    });
    if (response.data.code === 0 && response.data.data.items) {
      const sortedItems = response.data.data.items
        .filter(post => post.status === 'published')
        .sort((a, b) => new Date(b.updatedTime).getTime() - new Date(a.updatedTime).getTime());
      recentBlogPosts.value = sortedItems.slice(0, 4); // Take the top 4 most recently updated published posts

      const tagIds = sortedItems.map(post => post.tagId);
      await fetchTags(tagIds);
    }
  } catch (error) {
    console.error('Error fetching recent blog posts:', error);
  }
};

// 添加此方法用于博客跳转
const goToBlog = (id: number) => {
  router.push({ path: '/blog', query: { blogId: id } });
};
</script>

<template>
  <div class="right-side">
    <div class="recent-updates">
      <h3>Recently Updated</h3>
      <ul>
        <!-- 动态渲染最近更新的博客 -->
        <li v-for="post in recentBlogPosts" :key="post.blogId">
          <!-- 使用 @click.prevent 来防止默认行为并调用 goToBlog 方法 -->
          <a @click.prevent="goToBlog(post.blogId)" :title="post.title">{{ post.title }}</a>
        </li>
      </ul>
    </div>
    <div class="trending-tags">
      <h3>Trending Tags</h3>
      <div class="tags">
        <!-- 动态渲染热门标签 -->
        <span
          v-for="tag in trendingTags"
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </span>
        <p v-if="!trendingTags.length">No trending tags available.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.right-side {
  width: 20%;
  padding: 20px;
  box-sizing: border-box;
  background: #f9f9f9;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  overflow-y: auto;
  z-index: 1000;
}

.right-side .search-bar {
  padding: 10px 0;
}

/* 统一 Recently Updated 和 Trending Tags 的标题字体大小 */
.right-side h3 {
  font-size: 20px; /* 统一的标题字体大小 */
  margin-bottom: 20px;
  color: #333;
  font-weight: bold;
  border-bottom: 2px solid #ddd;
  padding-bottom: 5px;
}

.right-side .recent-updates li a {
  color: #333;
  text-decoration: none;
  display: block;
  /* 设置文章标题的字体大小与 tagName 相同 */
  font-size: 14px; /* 文章标题字体大小 */
}

.right-side .recent-updates li a:hover {
  text-decoration: underline;
  color: #555;
}

.right-side .trending-tags {
  margin-top: 20px;
}

.right-side .trending-tags .tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  list-style-type: none;
}

/* 设置标签内文本的字体大小与文章标题相同 */
.right-side .trending-tags .tag {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px; /* 与文章标题字体大小一致 */
  transition: background-color 0.3s, color 0.3s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background-color: transparent;
  border: 1px solid #e0e0e0;
  color: #333;
  cursor: pointer;
}

.right-side ul {
  padding: 0px 5px;
  margin: 0;
  font-size: 14px;
  text-align: left;
  color: gray;
}

.right-side li {
  padding: 5px 0;
  border-bottom: 1px solid #ddd;
}

.right-side li:last-child {
  border-bottom: none;
}
</style>