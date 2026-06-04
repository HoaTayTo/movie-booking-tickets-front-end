import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes:
  [
    {
      path:'/',
      name:'home',
      component:()=>import('@/views/HomeView.vue')
    },
    {
      path:'/login',
      name:'login',
      component:()=>import('@/views/LoginView.vue'),
      meta:{guestOnly:true}
    },
    {
      path:'/register',
      name:'register',
      component:()=>import('@/views/RegisterView.vue'),
      meta: { guestOnly: true }
    },
    {
      path: '/movies/:id',
      name: 'movie-detail',
      component: () => import('@/views/MovieDetailView.vue'),
    },
    {
      path: '/booking/:showtimeId',
      name: 'booking',
      component: () => import('@/views/BookingView.vue'),
      // Đánh dấu trang này yêu cầu bắt buộc đăng nhập (requiresAuth)
      meta: { requiresAuth: true }
    },
    {
      path: '/vnpay/return',
      name: 'vnpay-return',
      component: () => import('@/views/VNPayReturnView.vue'),
    },
    {
      path: '/my-tickets',
      name: 'my-tickets',
      component: () => import('@/views/MyTicketsView.vue'),
      meta: { requiresAuth: true }
    }
  ],
})

router.beforeEach((to, from) => {
  const authStore = useAuthStore()
  // 1. Nếu trang yêu cầu đăng nhập mà user chưa đăng nhập -> chuyển sang trang login
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' }
  }
  // 2. Nếu trang chỉ dành cho khách mà user đã đăng nhập -> chuyển về trang chủ
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'home' }
  }
  // 3. Cho phép tiếp tục di chuyển sang trang khác
  return true
})

export default router
