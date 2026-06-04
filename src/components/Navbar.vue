<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Hàm xử lý đăng xuất
const handleLogout = async () => {
  await authStore.logout()
  // Đăng xuất xong chuyển hướng về trang đăng nhập
  router.push({ name: 'login' })
}
</script>

<template>
  <!-- Navbar dạng Glassmorphism xịn sò dính chặt ở trên cùng -->
  <nav class="sticky top-0 z-50 bg-[#15171e]/85 backdrop-blur-md border-b border-gray-800 px-6 py-4">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <!-- Logo thương hiệu -->
      <router-link :to="{ name: 'home' }" class="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 tracking-tight flex items-center gap-2">
        🎬 CineBook
      </router-link>

      <!-- Menu góc phải -->
      <div class="flex items-center gap-6">
        <!-- Đã đăng nhập -> Hiện Tên & Nút Đăng xuất -->
        <template v-if="authStore.isAuthenticated">
        <!-- Link Lịch sử đặt vé -->
          <router-link
            :to="{ name: 'my-tickets' }"
            class="text-gray-300 hover:text-white text-sm font-medium mr-2 transition-colors"
          >
            Vé của tôi
          </router-link>
          <span class="text-gray-300 text-sm">
            Xin chào, <span class="text-purple-400 font-semibold">{{ authStore.user?.name }}</span>
          </span>
          <button
            @click="handleLogout"
            class="cursor-pointer bg-red-600/10 hover:bg-red-600 border border-red-500/20 hover:border-red-500 text-red-400 hover:text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
          >
            Đăng xuất
          </button>
        </template>

        <!-- Chưa đăng nhập -> Hiện nút Đăng nhập & Đăng ký -->
        <template v-else>
          <router-link
            :to="{ name: 'login' }"
            class="text-gray-300 hover:text-white text-sm font-medium transition-colors"
          >
            Đăng nhập
          </router-link>
          <router-link
            :to="{ name: 'register' }"
            class="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 shadow-md shadow-purple-500/10"
          >
            Đăng ký
          </router-link>
        </template>
      </div>
    </div>
  </nav>
</template>
