<script setup>
import { ref, onMounted } from 'vue'
import api from '@/utils/api'

const tickets = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// Tải lịch sử đặt vé từ API
const fetchMyTickets = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    // Gọi API: GET /api/tickets (đã được tự động đính kèm Token trong Header)
    const response = await api.get('/tickets')
    tickets.value = response.data
  } catch (error) {
    console.error('Lỗi khi tải lịch sử vé:', error)
    errorMessage.value = 'Không thể tải danh sách vé xem phim của bạn.'
  } finally {
    isLoading.value = false
  }
}

// Định dạng ngày giờ hiển thị
const formatDateTime = (timeString) => {
  if (!timeString) return ''
  const date = new Date(timeString)
  const time = date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
  const d = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
  return `${time} - ${d}`
}

onMounted(() => {
  fetchMyTickets()
})
</script>

<template>
  <div class="min-h-screen bg-[#0d0e12] py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto">

      <!-- Tiêu đề -->
      <div class="mb-10 text-center relative">
        <div class="absolute -top-16 -left-16 w-48 h-48 bg-purple-600 rounded-full blur-[100px] opacity-15 pointer-events-none"></div>
        <h2 class="text-3xl font-extrabold text-white tracking-tight flex items-center justify-center gap-2">
          <span class="w-1.5 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full inline-block"></span>
          Vé Xem Phim Của Bạn
        </h2>
        <p class="mt-2 text-gray-400 text-sm">Xem lại toàn bộ danh sách vé và trạng thái thanh toán của bạn</p>
      </div>

      <!-- Trạng thái Loading -->
      <div v-if="isLoading" class="text-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
        <p class="text-gray-400 mt-4">Đang tải lịch sử đặt vé...</p>
      </div>

      <!-- Trạng thái Lỗi -->
      <div v-else-if="errorMessage" class="text-center py-16 bg-[#15171e] rounded-2xl border border-red-500/20 max-w-md mx-auto">
        <p class="text-red-400 mb-4">{{ errorMessage }}</p>
        <button @click="fetchMyTickets" class="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-2 rounded-xl transition-colors">
          Thử lại
        </button>
      </div>

      <!-- Danh sách vé thực tế -->
      <div v-else-if="tickets.length > 0" class="space-y-6">
        <div
          v-for="ticket in tickets"
          :key="ticket.id"
          class="bg-[#15171e] border border-gray-800 rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-center shadow-lg relative overflow-hidden group hover:border-purple-500/40 transition-all duration-300"
        >
          <!-- Trạng thái Vé (Đóng dấu) -->
          <div class="absolute top-4 right-4 z-10 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border"
            :class="[
              ticket.status === 'paid' ? 'bg-green-500/10 border-green-500/30 text-green-400' : '',
              ticket.status === 'pending' ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' : '',
              ticket.status === 'cancelled' ? 'bg-red-500/10 border-red-500/30 text-gray-500' : ''
            ]"
          >
            {{
              ticket.status === 'paid' ? 'Đã thanh toán' :
              ticket.status === 'pending' ? 'Chờ thanh toán' : 'Đã hủy'
            }}
          </div>

          <!-- Poster phim thu nhỏ -->
          <div class="w-20 h-28 bg-gray-900 border border-gray-700 rounded-xl overflow-hidden shrink-0">
            <img
              v-if="ticket.showtime?.movie?.poster_url"
              :src="ticket.showtime.movie.poster_url ? (ticket.showtime.movie.poster_url.startsWith('http') ? ticket.showtime.movie.poster_url : 'http://localhost:8000/storage/' + ticket.showtime.movie.poster_url) : ''"
              class="w-full h-full object-cover"
            />
          </div>

          <!-- Thông tin chi tiết vé -->
          <div class="flex-grow space-y-3 w-full text-center md:text-left">
            <div>
              <h3 class="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">{{ ticket.showtime?.movie?.title }}</h3>
              <p class="text-xs text-gray-500 mt-1">{{ ticket.showtime?.room?.cinema?.name }} - {{ ticket.showtime?.room?.name }}</p>
            </div>

            <div class="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 text-sm text-gray-400">
              <div>
                <span class="text-gray-500">Giờ chiếu:</span>
                <span class="text-white font-medium ml-1.5">{{ formatDateTime(ticket.showtime?.start_time) }}</span>
              </div>
              <div>
                <span class="text-gray-500">Mã vé:</span>
                <span class="text-purple-400 font-bold ml-1.5">#CB-{{ ticket.id }}</span>
              </div>
            </div>

            <!-- Danh sách ghế đã mua -->
            <div class="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
              <span class="text-sm text-gray-500 mr-1">Ghế ngồi:</span>
              <span
                v-for="seat in ticket.seats"
                :key="seat.id"
                class="bg-purple-600/15 border border-purple-500/20 text-purple-400 text-xs font-semibold px-2 py-0.5 rounded"
              >
                {{ seat.row }}{{ seat.number }}
              </span>
            </div>
          </div>

          <!-- Tổng tiền vé -->
          <div class="shrink-0 border-t border-gray-800 md:border-t-0 md:border-l md:pl-6 pt-4 md:pt-0 w-full md:w-auto flex flex-col items-center md:items-end justify-center">
            <span class="text-xs text-gray-500">Tổng thanh toán</span>
            <span class="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mt-1">
              {{ Number(ticket.total_price).toLocaleString('vi-VN') }}đ
            </span>
          </div>

        </div>
      </div>

      <!-- Không có vé nào -->
      <div v-else class="text-center py-20 bg-[#15171e] rounded-3xl border border-gray-800 max-w-md mx-auto">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
        <h3 class="text-lg font-bold text-white mb-2">Chưa mua vé nào</h3>
        <p class="text-gray-400 text-sm mb-6 px-4">Lịch sử của bạn đang trống. Hãy chọn phim và trải nghiệm mua chiếc vé đầu tiên nhé!</p>
        <router-link :to="{ name: 'home' }" class="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors">
          Đặt vé ngay
        </router-link>
      </div>

    </div>
  </div>
</template>
