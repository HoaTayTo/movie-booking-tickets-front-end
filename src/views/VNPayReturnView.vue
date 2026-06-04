<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/utils/api'

const route = useRoute()
const status = ref('processing') // 'processing', 'success', 'failed'
const message = ref('Đang xác thực kết quả giao dịch thanh toán từ VNPay...')

const verifyPayment = async () => {
  try {
    // Gửi toàn bộ query parameters từ URL lên Laravel API để kiểm tra chữ ký
    const response = await api.get('/vnpay/callback', {
      params: route.query
    })

    if (response.success) {
      status.value = 'success'
      message.value = 'Thanh toán thành công! Vé xem phim của bạn đã được xác nhận.'
    } else {
      status.value = 'failed'
      message.value = response.message || 'Thanh toán thất bại.'
    }
  } catch (error) {
    console.error('Lỗi xác thực thanh toán:', error)
    status.value = 'failed'
    if (error.response && error.response.data && error.response.data.message) {
      message.value = error.response.data.message
    } else {
      message.value = 'Giao dịch không hợp lệ hoặc đã xảy ra lỗi xác thực chữ ký.'
    }
  }
}

onMounted(() => {
  verifyPayment()
})
</script>

<template>
  <div class="min-h-screen bg-[#0d0e12] flex items-center justify-center px-4">
    <div class="max-w-md w-full bg-[#15171e] rounded-3xl border border-gray-800 p-8 text-center shadow-2xl relative overflow-hidden">
      <!-- Hiệu ứng màu nền -->
      <div class="absolute -top-24 -left-24 w-48 h-48 bg-purple-600 rounded-full blur-[80px] opacity-20 pointer-events-none"></div>

      <div class="relative z-10 space-y-6">
        <!-- Icon theo trạng thái -->
        <div>
          <!-- Đang xử lý -->
          <div v-if="status === 'processing'" class="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto"></div>

          <!-- Thành công -->
          <div v-else-if="status === 'success'" class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-500/10 border border-green-500/30">
            <svg class="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <!-- Thất bại -->
          <div v-else-if="status === 'failed'" class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-500/10 border border-red-500/30">
            <svg class="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>

        <!-- Tiêu đề & Thông báo -->
        <div class="space-y-2">
          <h2 class="text-2xl font-extrabold text-white">
            <span v-if="status === 'processing'">Đang xác thực...</span>
            <span v-else-if="status === 'success'" class="text-green-500">Thành công!</span>
            <span v-else class="text-red-500">Thanh toán thất bại</span>
          </h2>
          <p class="text-gray-400 text-sm leading-relaxed px-2">{{ message }}</p>
        </div>

        <!-- Nút quay về -->
        <div class="pt-4">
          <router-link
            :to="{ name: 'home' }"
            class="inline-block w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/15"
          >
            Quay lại trang chủ
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
