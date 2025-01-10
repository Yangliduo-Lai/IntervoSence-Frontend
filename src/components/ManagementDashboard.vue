<template>
  <div class="management-dashboard">
    <div class="sidebar">
      <h2>投诉列表</h2>
      <ul>
        <li
          v-for="complaint in complaints.items"
          :key="complaint.blogId"
          :class="{ active: selectedComplaint?.blogId === complaint.blogId }"
          @click="selectComplaint(complaint)"
        >
          投诉ID: {{ complaint.complaintId }} - 用户ID: {{ complaint.userId }}
        </li>
      </ul>
    </div>
    <div class="details">
      <div v-if="selectedComplaint">
        <h2>投诉详情</h2>
        <p><strong>投诉标题:</strong> {{ selectedComplaint.complaintTitle }}</p>
        <p><strong>投诉内容:</strong> {{ selectedComplaint.complaintContent }}</p>
        <p><strong>时间:</strong> {{ formattedTime(selectedComplaint.createdTime) }}</p>
        <p><strong>状态:</strong> {{ selectedComplaint.status }}</p>

        <button class="update-status" @click="resolveComplaint">标记为已解决</button>

        <h3>文章详情</h3>
        <div v-if="article">
          <p><strong>文章ID:</strong> {{ article.blogId }}</p>
          <p><strong>标题:</strong> {{ article.title }}</p>
          <p><strong>摘要:</strong></p>
          <p>{{ article.concepts }}</p>
          <button class="danger" @click="deleteArticleAndResolveComplaint">删除文章</button>
        </div>
        <div v-else>
          <p>正在加载文章信息...</p>
        </div>

        <h3>用户详情</h3>
        <div v-if="user">
          <p><strong>用户ID:</strong> {{ user.id }}</p>
          <p><strong>用户名:</strong> {{ user.name }}</p>
          <button class="danger" @click="banUser">封禁用户</button>
        </div>
        <div v-else>
          <p>正在加载用户信息...</p>
        </div>
      </div>
      <div v-else>
        <p>请选择一个投诉以查看详情。</p>
      </div>
    </div>
  </div>
</template>

<script>
import axiosInstance from '~/utils/axiosInstance'; // 假设你有一个 axios 实例

export default {
  data() {
    return {
      complaints: {
        total: 0,
        items: [],
      },
      selectedComplaint: null,
      articles: {},
      users: {},
      article: null,
      user: null,
    };
  },
  methods: {
    async fetchComplaints() {
      try {
        const response = await axiosInstance.get('/complaints/page', {
          params: { pageNum: 1, pageSize: 99, status: 'pending' },
        });
        if (response.data.code === 0) {
          this.complaints = response.data.data;
        } else {
          console.error("Error fetching complaints:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching complaints:", error);
      }
    },
    selectComplaint(complaint) {
      this.selectedComplaint = complaint;
      this.article = null; // Reset article when selecting a new complaint
      this.user = null;   // Reset user when selecting a new complaint

      // Fetch article and user data based on the selected complaint
      this.fetchBlog(complaint.blogId);
      this.fetchUser(complaint.userId);
    },
    async fetchBlog(blogId) {
      try {
        const response = await axiosInstance.get(`/blog?blogId=${blogId}`);
        if (response.data.code === 0) {
          this.article = response.data.data;
        } else {
          console.error("Error fetching blog:", response.data.message);
          this.article = null; // Set article to null in case of error
        }
      } catch (error) {
        console.error("Error fetching blog:", error);
        this.article = null; // Set article to null in case of error
      }
    },
    async fetchUser(userId) {
  try {
    const response = await axiosInstance.get(`/user/name?userId=${userId}`);
    if (response.data.code === 0) {
      // 假设返回的是一个简单的字符串作为用户名
      const userName = response.data.data;
      this.user = { id: userId, name: userName };

      // 如果有邮箱等其他信息，可以在这里添加默认值或额外请求
    } else {
      console.error("Error fetching user:", response.data.message);
      this.user = null; // Set user to null in case of error
    }
  } catch (error) {
    console.error("Error fetching user:", error);
    this.user = null; // Set user to null in case of error
  }
},
    async deleteArticleAndResolveComplaint() {
    if (this.selectedComplaint && this.article) {
      if (confirm('确定删除这篇文章吗？')) {
        console.log("Deleting article with blogId:", this.article.blogId);

        const params = {
          blogId: this.article.blogId,
          status: "deleted",
        };

        try {
          const response = await axiosInstance.post('/blog/status/update', {}, { params });
          if (response.data.code === 0) {
            alert(`文章 "${this.article.title}" 已标记为已删除`);
            this.article = null;

            // 然后，更新投诉状态为 "resolved"
            await this.updateComplaintStatus("resolved");

            // 从本地列表中移除已解决的投诉
            this.removeComplaint(this.selectedComplaint.complaintId);
          } else {
            console.error("Error updating blog status:", response.data.message);
            alert("更新文章状态失败");
          }
        } catch (error) {
          console.error("Error updating blog status:", error);
          alert("更新文章状态失败");
        }
      }
    } else {
      alert("请选择一个投诉以进行操作");
    }
  },

  async updateComplaintStatus(status) {
    if (this.selectedComplaint) {
      const complaintData = {
        status,
        complaintId: this.selectedComplaint.complaintId,
      };

      try {
        const response = await axiosInstance.put('/complaints/update', complaintData);
        if (response.data.code === 0) {
          alert("投诉已成功标记为已解决");
          // 更新本地状态以反映更改
          this.selectedComplaint.status = status;
        } else {
          console.error("Error updating complaint:", response.data.message);
          alert("更新投诉状态失败");
        }
      } catch (error) {
        console.error("Error updating complaint:", error);
        alert("更新投诉状态失败");
      }
    }
  },
    resolveComplaint() {
      if (this.selectedComplaint) {
        if (confirm('确定将此投诉标记为已解决吗？')) {
          const complaintData = {
            status: "resolved",
            complaintId: this.selectedComplaint.complaintId,
          };

          axiosInstance.put('/complaints/update', complaintData)
            .then(response => {
              if (response.data.code === 0) {
                alert("投诉已成功标记为已解决");
                // Update the local state to reflect the change
                this.selectedComplaint.status = "resolved";
                // Remove the complaint from the list
                this.removeComplaint(this.selectedComplaint.complaintId);
              } else {
                console.error("Error updating complaint:", response.data.message);
                alert("更新投诉状态失败");
              }
            })
            .catch(error => {
              console.error("Error updating complaint:", error);
              alert("更新投诉状态失败");
            });
        }
      } else {
        alert("请选择一个投诉以进行操作");
      }
    },
    async banUser() {
  if (this.user) {
    if (confirm('确定封禁该用户吗？')) {
      const params = {
        userId: this.user.id,
        role: "user", // 根据您的需求设置为"user"
      };

      try {
        const response = await axiosInstance.post('/user/status/update', {}, { params });
        if (response.data.code === 0) {
          alert(`用户 "${this.user.name}" 已封禁`);
          this.user = null; // 清除当前用户信息
          // 更新投诉列表，因为被封禁的用户可能关联有投诉
          this.fetchComplaints();
        } else {
          console.error("Error banning user:", response.data.message);
          alert("封禁用户失败");
        }
      } catch (error) {
        console.error("Error banning user:", error);
        alert("封禁用户失败");
      }
    }
  } else {
    alert("请选择一个用户以进行操作");
  }
},
    removeComplaint(complaintId) {
      this.complaints.items = this.complaints.items.filter(item => item.complaintId !== complaintId);
      this.selectedComplaint = null; // Clear the selected complaint after removal
    },
    formattedTime(dateString) {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },
  },
  mounted() {
    this.fetchComplaints();
  },
};
</script>

<style scoped>
.management-dashboard {
  display: flex;
  height: 100vh;
}
.sidebar {
  width: 30%;
  border-right: 1px solid #ddd;
  padding: 20px;
  overflow-y: auto;
}
.details {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  padding: 10px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
}
li.active {
  background-color: #f0f0f0;
}
.danger {
  background-color: red;
  color: white;
  border: none;
  padding: 10px 15px;
  margin: 10px 0;
  cursor: pointer;
}
.update-status {
  background-color: green;
  color: white;
  border: none;
  padding: 10px 15px;
  margin: 10px 0;
  cursor: pointer;
}
</style>



