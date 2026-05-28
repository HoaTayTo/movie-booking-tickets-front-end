<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Khởi tạo các trạng thái bằng ref()
const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')

// Hàm xử lý khi người dùng nhấn nút Đăng nhập
const handleLogin = async () => {
  if (!email.value || !password.value) {
    errorMessage.value = 'Vui lòng nhập đầy đủ email và mật khẩu.'
    return
  }

  try {
    isLoading.value = true
    errorMessage.value = ''

    // Gọi hàm login từ Auth Store
    await authStore.login({
      email: email.value,
      password: password.value
    })

    // Đăng nhập thành công -> Chuyển hướng người dùng về trang chủ
    router.push({ name: 'home' })
  } catch (error) {
    console.error('Đăng nhập lỗi:', error)

    // Hiển thị thông báo lỗi trả về từ Laravel Backend
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage.value = error.response.data.message
    } else {
      errorMessage.value = 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <!-- Background tối màu hiện đại của rạp phim -->
  <div class="min-h-screen bg-[#0d0e12] flex items-center justify-center px-4 py-12">
    <!-- Card Đăng nhập với hiệu ứng kính mờ (Glassmorphism) -->
    <div class="max-w-md w-full bg-[#15171e]/80 backdrop-blur-md p-8 rounded-2xl border border-gray-800 shadow-2xl relative overflow-hidden">
      <!-- Hai vòng tròn màu neon mờ làm nền ảo diệu -->
      <div class="absolute -top-24 -left-24 w-48 h-48 bg-purple-600 rounded-full blur-[80px] opacity-30 pointer-events-none"></div>
      <div class="absolute -bottom-24 -right-24 w-48 h-48 bg-blue-600 rounded-full blur-[80px] opacity-30 pointer-events-none"></div>

      <div class="relative z-10">
        <!-- Tiêu đề trang -->
        <div class="text-center mb-8">
          <h2 class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 tracking-tight">
            CineBook
          </h2>
          <p class="mt-2 text-sm text-gray-400">Đăng nhập để đặt vé xem phim</p>
        </div>

        <!-- Thông báo lỗi khi đăng nhập sai -->
        <div v-if="errorMessage" class="mb-4 p-3 bg-red-950/50 border border-red-500/30 text-red-400 text-sm rounded-lg flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Form đăng nhập -->
        <form @submit.prevent="handleLogin" class="space-y-6">
          <!-- Ô Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-300 mb-1.5">Địa chỉ Email</label>
            <input
              id="email"
              type="email"
              v-model="email"
              required
              placeholder="example@gmail.com"
              class="w-full bg-[#1b1e26] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            />
          </div>

          <!-- Ô Mật khẩu -->
          <div>
            <label for="password" class="block text-sm font-medium text-gray-300 mb-1.5">Mật khẩu</label>
            <input
              id="password"
              type="password"
              v-model="password"
              required
              placeholder="••••••••"
              class="w-full bg-[#1b1e26] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            />
          </div>

          <!-- Nút bấm submit có hiệu ứng loading -->
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-[#0d0e12] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
          >
            <!-- Biểu tượng xoay tròn khi đang load -->
            <svg v-if="isLoading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isLoading ? 'Đang xử lý...' : 'Đăng nhập' }}</span>
          </button>
        </form>

        <!-- Link chuyển sang đăng ký -->
        <p class="mt-6 text-center text-sm text-gray-400">
          Chưa có tài khoản?
          <router-link :to="{ name: 'register' }" class="font-medium text-purple-400 hover:text-purple-300 hover:underline transition-colors ml-1">
            Đăng ký ngay
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>
