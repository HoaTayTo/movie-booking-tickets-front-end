<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Định nghĩa các trường nhập liệu cho form đăng ký
const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')

const isLoading = ref(false)
const errorMessage = ref('')

// Hàm xử lý đăng ký tài khoản
const handleRegister = async () => {
  // 1. Kiểm tra nhanh (Validate) cơ bản ở Frontend
  if (!name.value || !email.value || !password.value || !passwordConfirmation.value) {
    errorMessage.value = 'Vui lòng nhập đầy đủ tất cả thông tin.'
    return
  }

  if (password.value !== passwordConfirmation.value) {
    errorMessage.value = 'Mật khẩu xác nhận không khớp.'
    return
  }

  try {
    isLoading.value = true
    errorMessage.value = ''

    // 2. Gọi hàm register từ Auth Store
    await authStore.register({
      name: name.value,
      email: email.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value
    })

    // 3. Đăng ký và đăng nhập thành công -> đưa về trang chủ
    router.push({ name: 'home' })
  } catch (error) {
    console.error('Đăng ký thất bại:', error)

    // Hiển thị lỗi trả về từ Laravel Backend (VD: email đã tồn tại, mật khẩu quá ngắn...)
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage.value = error.response.data.message
    } else {
      errorMessage.value = 'Đăng ký tài khoản thất bại. Vui lòng kiểm tra lại thông tin.'
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <!-- Background tối màu đồng nhất với trang Login -->
  <div class="min-h-screen bg-[#0d0e12] flex items-center justify-center px-4 py-12">
    <!-- Card Đăng ký hiệu ứng Glassmorphism kính mờ -->
    <div class="max-w-md w-full bg-[#15171e]/80 backdrop-blur-md p-8 rounded-2xl border border-gray-800 shadow-2xl relative overflow-hidden">
      <!-- Vòng tròn màu hồng và tím nhạt mờ làm nền ảo diệu -->
      <div class="absolute -top-24 -left-24 w-48 h-48 bg-pink-600 rounded-full blur-[80px] opacity-30 pointer-events-none"></div>
      <div class="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-600 rounded-full blur-[80px] opacity-30 pointer-events-none"></div>

      <div class="relative z-10">
        <!-- Tiêu đề -->
        <div class="text-center mb-6">
          <h2 class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 tracking-tight">
            Tạo tài khoản
          </h2>
          <p class="mt-2 text-sm text-gray-400">Đăng ký tham gia hệ thống CineBook</p>
        </div>

        <!-- Thông báo lỗi khi đăng ký lỗi -->
        <div v-if="errorMessage" class="mb-4 p-3 bg-red-950/50 border border-red-500/30 text-red-400 text-sm rounded-lg flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Form Đăng ký -->
        <form @submit.prevent="handleRegister" class="space-y-4">
          <!-- Trường Họ và tên -->
          <div>
            <label for="name" class="block text-sm font-medium text-gray-300 mb-1">Họ và tên</label>
            <input
              id="name"
              type="text"
              v-model="name"
              required
              placeholder="Nguyễn Văn A"
              class="w-full bg-[#1b1e26] border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            />
          </div>

          <!-- Trường Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-300 mb-1">Địa chỉ Email</label>
            <input
              id="email"
              type="email"
              v-model="email"
              required
              placeholder="example@gmail.com"
              class="w-full bg-[#1b1e26] border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            />
          </div>

          <!-- Trường Mật khẩu -->
          <div>
            <label for="password" class="block text-sm font-medium text-gray-300 mb-1">Mật khẩu</label>
            <input
              id="password"
              type="password"
              v-model="password"
              required
              placeholder="••••••••"
              class="w-full bg-[#1b1e26] border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            />
          </div>

          <!-- Trường Xác nhận Mật khẩu -->
          <div>
            <label for="password_confirmation" class="block text-sm font-medium text-gray-300 mb-1">Xác nhận mật khẩu</label>
            <input
              id="password_confirmation"
              type="password"
              v-model="passwordConfirmation"
              required
              placeholder="••••••••"
              class="w-full bg-[#1b1e26] border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            />
          </div>

          <!-- Nút Đăng ký (Có spinner khi đang xử lý) -->
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full mt-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-[#0d0e12] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
          >
            <svg v-if="isLoading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isLoading ? 'Đang tạo tài khoản...' : 'Đăng ký' }}</span>
          </button>
        </form>

        <!-- Quay lại trang Login -->
        <p class="mt-6 text-center text-sm text-gray-400">
          Đã có tài khoản?
          <router-link :to="{ name: 'login' }" class="font-medium text-purple-400 hover:text-purple-300 hover:underline transition-colors ml-1">
            Đăng nhập ngay
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>
