<template>
    <div class="semantics">
      <h1 v-if="tagName">{{ tagName }}</h1>
      <ul class="article-list">
        <li v-for="article in articles" :key="article.blogId">
          <a @click.prevent="goToBlog(article.blogId)" v-if="article.title">{{ article.title }}</a>
          <span v-if="article.createdTime">{{ formattedDate(article.createdTime) }}</span>
        </li>
      </ul>
    </div>
  </template>
  
  <script>
  import axiosInstance from '~/utils/axiosInstance';
  import { useRouter } from 'vue-router';
  
  export default {
    data() {
      return {
        articles: [],
        tagName: ''
      };
    },
    setup() {
      const router = useRouter();
      return { router };
    },
    watch: {
      '$route.query': {
        immediate: true,
        handler(toParams) {
          this.fetchArticlesByTagId(toParams);
          this.fetchTagName(toParams.tagId);
        }
      }
    },
    methods: {
      async fetchArticlesByTagId(params) {
    const { pageNum = 1, pageSize = 99, tagId } = params;
    try {
      const response = await axiosInstance.get('/blog/page', {
        params: { pageNum, pageSize, tagId }
      });
      const result = response.data;
      if (result.code === 0) {
        // 在前端过滤文章，只保留 status 为 'published' 的文章
        this.articles = (result.data.items || []).filter(article => article.status === 'published');
      } else {
        console.error('Failed to load articles:', result.message);
        alert('Failed to load articles: ' + result.message);
      }
    } catch (error) {
      console.error('Failed to fetch articles:', error);
      alert('Failed to fetch articles: ' + error.toString());
    }
  },
      async fetchTagName(tagId) {
        if (!tagId) return;
  
        try {
          const response = await axiosInstance.get(`/tag/detail?tagId=${tagId}`);
          const result = response.data;
          if (result.code === 0 && result.data) {
            this.tagName = result.data.tagName;
          } else {
            console.error('Failed to load tag name:', result.message);
            this.tagName = ''; // 或者设置为默认值
          }
        } catch (error) {
          console.error('Failed to fetch tag name:', error);
          this.tagName = ''; // 或者设置为默认值
        }
      },
      formattedDate(dateString) {
        const date = new Date(dateString.replace(' ', 'T')); // 处理带有空格的时间字符串
        return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
      },
      goToBlog(blogId) {
        this.router.push({ path: '/blog', query: { blogId } });
      }
    }
  };
  </script>
  
  <style scoped>
  /* 样式部分保持不变 */
  .semantics {
    height: calc(100vh - 60px); /* Adjusting the height to create a clean, unified look */
    overflow-y: auto; /* Ensures content is scrollable when exceeds container's height */
    margin: 20px; /* Provides uniform space around the container */
    padding: 0 20px 20px 20px; /* Right padding adjusted to provide a consistent internal spacing */
    background: #fff; /* Bright and clean background color */
    box-shadow: 0 4px 10px rgba(0,0,0,0.1); /* Subtle shadow for depth */
  }
  
  .semantics h1 {
    font-size: 24px; /* Slightly reduced for proportionate scaling */
    color: #333; /* Dark gray for better readability */
    padding-bottom: 5px; /* Reduced padding for a tighter header */
    margin-bottom: 20px; /* Consistent bottom margin */
    border-bottom: 2px solid #ddd; /* Subtle border for separation */
  }
  
  .article-list {
    list-style-type: none; /* No bullets */
    padding: 0; /* No padding to align with the design requirements */
    margin: 0; /* No margin to keep the elements compact */
  }
  
  .article-list li {
    margin-bottom: 20px; /* Increased spacing between entries for clarity */
    padding-bottom: 10px; /* Padding above the separator */
    border-bottom: 1px solid #eee; /* Lighter and thinner border for a minimalist look */
  }
  
  .article-list a {
    text-decoration: none; /* Removing underline from links */
    color: #4A90E2; /* Maintaining the thematic blue */
    font-size: 18px; /* Appropriate font size for readability */
    transition: color 0.3s ease; /* Smooth transition for hover effect */
    cursor: pointer;
  }
  
  .article-list a:hover {
    color: #2a6fbd; /* A darker shade of blue on hover for interactive feedback */
  }
  
  .article-list span {
    float: right; /* Ensures date is aligned to the right */
    color: #aaa; /* Light grey for subtle information */
    font-size: 14px; /* Small and non-intrusive font size */
    margin-top: 0; /* Aligned properly with the title */
  }
  
  /* Removing horizontal rules entirely for a clean look */
  .article-list hr {
    display: none;
  }
  </style>