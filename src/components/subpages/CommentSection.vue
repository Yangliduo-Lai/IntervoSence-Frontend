<template>
  <div>
    <el-card v-for="(comment, index) in comments" :key="index" style="margin-bottom: 10px;">
      <div slot="header" class="clearfix">
        <span>{{ comment.username }}</span>
        <span style="float: right; color: #666;">{{ formattedDate(comment.time) }}</span>
      </div>
      <p>{{ comment.content }}</p>

      <!-- 显示子评论数量和 View Replies 按钮 -->
      <div v-if="comment.comments && comment.comments.length > 0" class="reply-actions">
        <el-button @click="toggleReplies(comment)" type="text">{{ comment.showReplies ? 'Hide' : 'View' }} {{ comment.comments.length }} replies</el-button>
      </div>

      <!-- 条件性渲染子评论 -->
      <transition name="fade">
        <div v-if="comment.showReplies" class="replies-container">
          <CommentSection 
            :comments="comment.comments" 
            :blog-id="blogId" 
            :axios-instance="axiosInstance"
            @refresh-comments="$emit('refresh-comments')"
          />
        </div>
      </transition>

      <!-- 追评按钮 -->
      <div class="reply-actions">
        <el-button @click="toggleReplyForm(comment)" type="text">Reply</el-button>
      </div>

      <!-- 条件性渲染追评表单 -->
      <div v-if="comment.showReplyForm" class="reply-form">
        <el-input 
          v-model="comment.replyContent"
          type="textarea" 
          placeholder="Write a reply..." 
          rows="3"
          @keyup.enter="submitReply(comment)"
          style="width: 100%;"
        ></el-input>
        <div class="submit-reply-container">
          <el-button @click="submitReply(comment)" type="primary">Submit Reply</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

export default {
  props: ['comments', 'blogId', 'axiosInstance'], // 接收博客ID和Axios实例作为属性
  setup(props) {
    return {
      blogId: props.blogId,
      axiosInstance: props.axiosInstance,
    };
  },
  methods: {
    toggleReplies(comment) {
      // 直接修改 showReplies 属性，Vue 3 会自动追踪变化
      comment.showReplies = !comment.showReplies;
    },
    toggleReplyForm(comment) {
      // 直接修改 showReplyForm 属性，Vue 3 会自动追踪变化
      comment.showReplyForm = !comment.showReplyForm;
    },
    async submitReply(comment) {
      if (!comment.replyContent.trim()) {
        alert('Please enter a reply.');
        return;
      }

      try {
        const response = await this.axiosInstance.post('/comment/add', {
          blogId: this.blogId,
          content: comment.replyContent,
          parentId: comment.commentId, // 将父级评论ID作为parentId传递
          status: 'pending'
        });

        if (response.data.code === 0) {
          alert('Your reply has been submitted!');
          comment.replyContent = ''; // 清空输入框
          comment.showReplyForm = false; // 隐藏表单

          // 通知父组件刷新评论列表
          this.$emit('refresh-comments');
        } else {
          alert('Failed to submit reply: ' + response.data.message);
        }
      } catch (error) {
        console.error('Error submitting reply:', error);
        alert('An error occurred while submitting your reply.');
      }
    },
    formattedDate(dateString) {
      const date = new Date(dateString.replace(' ', 'T'));
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
  }
};
</script>

<style scoped>
.reply-actions {
  padding: 5px;
  text-align: right;
}

.reply-form {
  padding: 10px;
  border-top: 1px solid #ddd;
  width: 100%; /* 设置为100%以匹配父容器 */
}

.replies-container {
  margin-top: 10px;
  padding: 8px; /* 减少内边距 */
  background-color: #f9fafc;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 新增：用于限制子评论内容的高度 */
.replies-container .el-card {
  margin-bottom: 8px; /* 减少评论之间的间距 */
}

.replies-container .el-card__body {
  padding: 8px; /* 减少子评论内容的内边距 */
}

.replies-container p {
  font-size: 14px; /* 减小字体大小 */
  line-height: 1.4; /* 减小行高 */
}

.el-card__body {
  padding: 10px; /* 调整内边距 */
}

.el-card__header {
  padding: 5px 10px; /* 调整内边距 */
}

/* 简单的淡入淡出效果 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s; /* 修改为更快的过渡时间 */
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}

/* 新增样式：使提交按钮右对齐 */
.submit-reply-container {
  text-align: right; /* 将内容右对齐 */
  margin-top: 10px; /* 根据需要调整顶部间距 */
}
</style>