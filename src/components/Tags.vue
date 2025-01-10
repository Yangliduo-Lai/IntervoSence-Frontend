<template>
  <div class="tags-container">
    <div class="header">
      <h2>Tags</h2>
      <div class="add-tag-form">
        <input type="text" v-model="newTag" placeholder="Enter new tag name" />
        <button @click="addTag">Add Tag</button>
      </div>
    </div>
    <div class="tags">
      <router-link
        v-for="tag in tags"
        :key="tag.tagId"
        :to="{ name: 'BlogList', query: { pageNum: 1, pageSize: 99, tagId: tag.tagId } }"
        class="tag"
      >
        {{ tag.tagName }}
      </router-link>
      <p v-if="!tags.length">No tags available.</p>
    </div>
  </div>
</template>

<script>
import axiosInstance from '~/utils/axiosInstance';
import { useUserStore } from "~/stores/user";

export default {
  data() {
    return {
      tags: [],
      newTag: ''
    };
  },
  async created() {
    try {
      const response = await axiosInstance.get('tag/list');
      const result = response.data;
      if (result.code === 0) { // 假设0表示成功
        this.tags = result.data.map(item => ({
          tagId: item.tagId,
          tagName: item.tagName
        }));
      } else {
        console.error('Failed to load tags:', result.message);
        alert('Failed to load tags: ' + result.message);
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error);
      alert('Failed to fetch tags: ' + error.toString());
    }
  },
  methods: {
    async addTag() {
      if (!this.newTag.trim()) {
        alert('Please enter a valid tag name.');
        return;
      }

      try {
        const response = await axiosInstance.post('tag/add', { tagName: this.newTag });
        const result = response.data;
        if (result.code === 0) { // 假设0表示成功
          let newTagItem;
          if (result.data) {
            newTagItem = {
              tagId: result.data.tagId,
              tagName: result.data.tagName
            };
          } else {
            const lastTagId = this.tags.length > 0 ? Math.max(...this.tags.map(tag => tag.tagId)) : 0;
            newTagItem = {
              tagId: lastTagId + 1,
              tagName: this.newTag
            };
          }
          this.tags.push(newTagItem);
          this.newTag = '';
          alert('Tag added successfully!');
        } else {
          console.error('Failed to add tag:', result.message);
          alert('Failed to add tag: ' + result.message);
        }
      } catch (error) {
        console.error('Failed to add tag:', error);
        alert('Failed to add tag: ' + error.toString());
      }
    }
  }
};
</script>

<style scoped>
.tags-container {
  margin: 20px;
  padding: 0 20px 20px 20px;
  background: #fff;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 20px;
  border-bottom: 2px solid #ddd;
  padding-bottom: 5px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  list-style-type: none;
}

.tag {
  padding: 8px 16px;
  background-color: transparent;
  border-radius: 20px;
  border: 1px solid #e0e0e0;
  font-size: 14px;
  color: #333;
  text-decoration: none; /* 去掉下划线 */
  transition: background-color 0.3s, color 0.3s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.tag:hover {
  background-color: #e0e0e0;
  color: #2a6fbd;
}

.add-tag-form {
  display: flex;
  align-items: center;
}

.add-tag-form input {
  padding: 8px 12px;
  width: 200px;
  border: 1px solid #ccc;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.3s;
}

.add-tag-form input:focus {
  border-color: #2a6fbd;
}

.add-tag-form button {
  padding: 8px 16px;
  border: none;
  background-color: #2a6fbd;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  margin-left: 10px;
  transition: background-color 0.3s;
}

.add-tag-form button:hover {
  background-color: #235c91;
}
</style>