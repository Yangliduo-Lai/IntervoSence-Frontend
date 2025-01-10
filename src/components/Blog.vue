<template>
  <div v-if="loading" class="loading">Loading...</div>
  <div v-else-if="post" class="blog-post">
    <div class="post-header">
      <h1 class="post-title">{{ post.title }}</h1>
      <div class="post-meta">
        <span>Posted {{ formattedDate(post.createdTime) }} • Updated {{ formattedDate(post.updatedTime) }}</span>
        <span>By Author ID: {{ post.authorId }}</span>
        <span class="read-time">1 min read</span>
      </div>
    </div>
    <div class="post-content">
      <h2 class="post-section-title">Concepts</h2>
      <p>{{ post.concepts }}</p>
      <h2 class="post-section-title">Contents</h2>
      <p>{{ post.content }}</p>
    </div>
    <div class="post-tags">
      <!-- Display tag if available -->
      <el-tag v-if="tag" type="info">{{ tag.tagName }}</el-tag>
      <el-tag v-else type="info">No Tag Available</el-tag>
    </div>
    <div class="post-footer">
      <div class="post-license">
        This post is licensed under CC BY 4.0 by the author.
      </div>
      <div class="post-share">
        Share:
        <i class="el-icon-share"></i>
      </div>
    </div>
    <div class="post-reactions">
      <el-row :gutter="20">
        <el-col :span="24">
          <div class="reactions">
            <i class="el-icon-view"></i>
            <span>{{ post.views }} views</span>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="comments">
      <!-- 新增的全局评论表单，现在放在了评论显示的上方 -->
      <div class="comment-form">
        <el-tabs type="border-card">
          <el-tab-pane label="Write">
            <el-input 
              v-model="newCommentContent"
              type="textarea" 
              placeholder="Sign in to comment" 
              rows="4"
            ></el-input>
          </el-tab-pane>
          <el-tab-pane label="Preview">
            <p v-if="newCommentContent">{{ newCommentContent }}</p>
            <p v-else>No content to preview.</p>
          </el-tab-pane>
        </el-tabs>
        <div class="comment-actions">
          <el-button @click="submitNewComment" type="primary">Submit Comment</el-button>
        </div>
      </div>
      <h3 v-if="commentsTree.length > 0">{{ commentsTree.length }} comments</h3>
      <h3 v-else>No comments yet.</h3>
      <CommentSection 
        :comments="commentsTree" 
        :blog-id="route.query.blogId" 
        :axios-instance="axiosInstance"
        @refresh-comments="fetchComments" 
      />
    </div>
  </div>
  <div v-else class="error">Failed to load the blog post.</div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import axiosInstance from '~/utils/axiosInstance'; // Adjust path as necessary
import CommentSection from './subpages/CommentSection.vue';

export default {
  name: 'Blog',
  components: {
    CommentSection
  },
  setup() {
    const router = useRouter();
    const route = useRoute(); // 使用 useRoute 来获取当前路由信息
    const post = ref(null);
    const tag = ref(null);
    const loading = ref(true);
    const newCommentContent = ref('');
    const commentsFlat = ref([]); // 扁平化的评论列表
    const commentsTree = ref([]); // 构建后的评论树

    // 构建评论树的方法
    const buildCommentTree = (flatComments, rootId = null) => {
      return flatComments.filter(comment => comment.parentId === rootId).map(parentComment => ({
        ...parentComment,
        comments: buildCommentTree(flatComments, parentComment.commentId)
      }));
    };

    const fetchUsernameById = async (userId) => {
  try {
    const response = await axiosInstance.get(`/user/name?userId=${userId}`);
    if (response.data.code === 0 && typeof response.data.data === 'string') {
      return response.data.data; // 直接返回 data 字段作为用户名
    } else {
      console.error('Failed to load username:', response.data.message);
      return 'Unknown User';
    }
  } catch (error) {
    console.error('Failed to fetch username:', error);
    return 'Unknown User';
  }
};

    const fetchPost = async () => {
      try {
        const blogId = route.query.blogId; // 获取查询参数中的 blogId
        if (!blogId) {
          throw new Error('Blog ID not found');
        }
        const response = await axiosInstance.get(`blog?blogId=${blogId}`);
        if (response.data.code === 0 && response.data.data) {
          post.value = response.data.data;
          // Ensure comments array exists
          if (!Array.isArray(post.value.comments)) {
            post.value.comments = [];
          }
          // Fetch tag details using tagId
          if (post.value.tagId) {
            await fetchTag(post.value.tagId);
          }
          // Fetch comments for this blog post
          await fetchComments();
        } else {
          throw new Error('No data returned for the given Blog ID');
        }
      } catch (error) {
        console.error('Error fetching blog detail:', error);
        post.value = null; // Ensure post is set to null in case of error
      } finally {
        loading.value = false;
      }
    };

    const fetchTag = async (tagId) => {
      try {
        const response = await axiosInstance.get(`tag/detail?tagId=${tagId}`);
        const result = response.data;
        if (result.code === 0 && result.data) {
          tag.value = result.data;
        } else {
          console.error('Failed to load tag:', result.message);
          alert('Failed to load tag: ' + result.message);
        }
      } catch (error) {
        console.error('Failed to fetch tag:', error);
        alert('Failed to fetch tag: ' + error.toString());
      }
    };

    const fetchComments = async () => {
  try {
    const blogId = route.query.blogId;
    const response = await axiosInstance.get('/comment/page', {
      params: {
        pageNum: 1,
        pageSize: 10, // 根据需求调整每页显示的评论数量
        blogId: blogId
      }
    });
    if (response.data.code === 0 && response.data.data) {
      // 先处理顶层评论
      commentsFlat.value = await Promise.all(response.data.data.items.map(async item => ({
        ...item,
        username: await fetchUsernameById(item.userId), // 异步获取用户名
        time: formattedDate(item.createdTime),
        showReplies: false,
        showReplyForm: false,
        replyContent: ''
      })));

      // 如果有子评论，递归地为每个子评论获取用户名
      commentsFlat.value = await Promise.all(commentsFlat.value.map(async comment => {
        if (Array.isArray(comment.comments)) {
          comment.comments = await Promise.all(comment.comments.map(async subComment => ({
            ...subComment,
            username: await fetchUsernameById(subComment.userId), // 异步获取子评论用户名
            time: formattedDate(subComment.createdTime),
            showReplies: false,
            showReplyForm: false,
            replyContent: ''
          })));
        }
        return comment;
      }));

      // 构建评论树并更新 commentsTree
      commentsTree.value = buildCommentTree(commentsFlat.value);

      // 输出构建好的评论树
      console.log('Built Comment Tree:', commentsTree.value);
    } else {
      console.error('Failed to load comments:', response.data.message);
    }
  } catch (error) {
    console.error('Error fetching comments:', error);
  }
};

    const submitNewComment = async () => {
      if (!newCommentContent.value.trim()) {
        alert('Please enter a comment.');
        return;
      }

      try {
        const response = await axiosInstance.post('/comment/add', {
          blogId: route.query.blogId,
          content: newCommentContent.value,
          status: 'pending'
        });

        if (response.data.code === 0) {
          alert('Your comment has been submitted!');
          newCommentContent.value = ''; // 清空输入框

          // 刷新评论列表
          await fetchComments();
        } else {
          alert('Failed to submit comment: ' + response.data.message);
        }
      } catch (error) {
        console.error('Error submitting comment:', error);
        alert('An error occurred while submitting your comment.');
      }
    };

    const formattedDate = (dateString) => {
      const date = new Date(dateString.replace(' ', 'T'));
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };

    onMounted(() => {
      fetchPost();
    });

    // 监听路由变化并重新加载博客详情
    watch(
      () => route.query.blogId,
      async (newBlogId, oldBlogId) => {
        if (newBlogId !== oldBlogId) {
          loading.value = true;
          await fetchPost();
        }
      }
    );

    return {
      post,
      tag,
      loading,
      newCommentContent,
      submitNewComment,
      formattedDate,
      commentsFlat,
      commentsTree,
      axiosInstance,
      route,
      fetchComments // 暴露 fetchComments 方法以便子组件调用
    };
  }
};
</script>

<style scoped>
/* 样式部分 */
.blog-post {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.loading, .error {
  text-align: center;
  margin-top: 50px;
  font-size: 18px;
  color: #666;
}

.post-header {
  margin-bottom: 20px;
}

.post-title {
  font-size: 24px;
  margin-bottom: 10px;
}

.post-meta {
  font-size: 12px;
  color: #666;
}

.read-time {
  float: right;
}

.post-content {
  margin-bottom: 20px;
}

.post-section-title {
  font-size: 18px;
  margin-bottom: 10px;
  color: #333; /* 更深的颜色强调标题 */
}

.post-content p {
  line-height: 1.7; /* 增加行高，使文本更易读 */
  font-size: 16px; /* 稍大的字体 */
  color: #444; /* 更柔和的文字颜色 */
  margin-bottom: 20px; /* 段落间的间距 */
}

.post-tags {
  margin-bottom: 20px;
}

.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.post-license,
.post-share {
  font-size: 12px;
  color: #666;
}

.reactions {
  display: flex;
  align-items: center;
}

.comments {
  margin-bottom: 20px;
}

.comment-form {
  padding: 20px;
}

.comment-actions {
  text-align: right;
}
</style>