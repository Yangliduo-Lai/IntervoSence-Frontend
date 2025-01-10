import { createRouter,createWebHistory } from 'vue-router'

import VideoInfo from '~/components/VideoInfo.vue'
import Video from '~/components/Video.vue'

import Home from '../components/Main.vue'
import Login from '../components/Login.vue'
import Categories from '../components/Categories.vue'
import Tags from '../components/Tags.vue'
import Archives from '../components/Archives.vue'
import About from '../components/About.vue'
import Blog from '../components/Blog.vue'
import ManagementDashboard from '~/components/ManagementDashboard.vue'
import Register from '~/components/Register.vue'
import Userinfo from '~/components/Userinfo.vue'
import BlogListView from '~/components/BlogListView.vue'
// 创建路由器
const router = createRouter({
  history:createWebHistory(), // 路由器的工作模式
  routes:[
    {
      path:'/videoinfo',
      component:VideoInfo
    },
    {
      path:'/video',
      component:Video
    },
    {
      path:'/home',
      component:Home
    },
    {
      path:'/login',
      component:Login
    },
    {
      path:'/categories',
      component:Categories
    },
    {
      path:'/tags',
      component:Tags
    },
    {
      path:'/archives',
      component:Archives
    },
    {
      path:'/about',
      component:About
    },
    {
      path:'/management',
      component:ManagementDashboard
    },
    {
      path:'/register',
      component:Register
    },
    {
      path:'/userinfo',
      component:Userinfo
    },
    {
      path: '/blog',
      name: 'Blog',
      component: Blog
    },
    {
      path: '/blog-list',
      name: 'BlogList',
      component:BlogListView
    },
    {
      path: '/blogs', // 博客列表页面，可以接受查询参数如 ?keyword=example
      name: 'Blogs',
      component: Home // 使用 Main.vue 作为博客列表展示页面
    },
    
  ]
})

export default router