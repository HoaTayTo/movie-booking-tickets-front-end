<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()

const showtimeData = ref(null)
const selectedSeats = ref([]) // Lưu danh sách các ghế đang chọn
const isLoading = ref(true)
const errorMessage = ref('')
const isBooking = ref(false)

// Lấy thông tin sơ đồ ghế từ API (Đã đổi tên thành fetchSeatMap đồng bộ)
const fetchSeatMap = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    const response = await api.get(`/showtimes/${route.params.showtimeId}/seats`)
    showtimeData.value = response
  } catch (error) {
    console.error('Lỗi khi tải sơ đồ ghế:', error)
    errorMessage.value = 'Không thể tải sơ đồ ghế ngồi của suất chiếu này.'
  } finally {
    isLoading.value = false
  }
}

// Gom nhóm danh sách ghế theo hàng (Đã sửa lỗi ngoặc)
const rows = computed(() => {
  if (!showtimeData.value || !showtimeData.value.seats) return {}

  const map = {}

  // Duyệt qua từng ghế để phân nhóm theo hàng
  showtimeData.value.seats.forEach(seat => {
    if (!map[seat.row]) {
      map[seat.row] = []
    }
    map[seat.row].push(seat)
  })

  // Sắp xếp số ghế tăng dần theo từng hàng
  Object.keys(map).forEach(row => {
    map[row].sort((a, b) => Number(a.number) - Number(b.number))
  })

  return map
})

// Tính toán tổng tiền của các ghế đã chọn (Thường: Giá gốc, VIP: +20k, Couple: +50k)
const totalPrice = computed(() => {
  if (!showtimeData.value) return 0
  const basePrice = Number(showtimeData.value.base_price)

  return selectedSeats.value.reduce((total, seat) => {
    let price = basePrice
    if (seat.seat_type === 'vip') price += 20000
    if (seat.seat_type === 'couple') price += 50000
    return total + price
  }, 0)
})

// Hàm chọn / bỏ chọn ghế
const toggleSeatSelection = (seat) => {
  if (seat.status !== 'available') return

  const index = selectedSeats.value.findIndex(s => s.id === seat.id)
  if (index >= 0) {
    selectedSeats.value.splice(index, 1)
  } else {
    selectedSeats.value.push(seat)
  }
}

// Kiểm tra ghế có đang được chọn hay không
const isSeatSelected = (seatId) => {
  return selectedSeats.value.some(s => s.id === seatId)
}

// Xử lý xác nhận đặt vé gửi lên Laravel Backend
const handleBookTickets = async () => {
  if (selectedSeats.value.length === 0) return

  try {
    isBooking.value = true

    // 1. Gửi yêu cầu giữ ghế: POST /api/tickets/book
    const bookResponse = await api.post('/tickets/book', {
      showtime_id: route.params.showtimeId,
      seat_ids: selectedSeats.value.map(s => s.id)
    })

    // 2. Gọi tiếp API tạo link thanh toán VNPay: POST /api/vnpay/payment
    const paymentResponse = await api.post('/vnpay/payment', {
      ticket_id: bookResponse.ticket_id
    })

    // 3. Chuyển hướng người dùng sang cổng thanh toán VNPay
    if (paymentResponse.paymentUrl) {
      window.location.href = paymentResponse.paymentUrl
    } else {
      alert('Không nhận được liên kết thanh toán từ máy chủ.')
    }
  } catch (error) {
    console.error('Lỗi đặt vé hoặc thanh toán:', error)
    if (error.response && error.response.data && error.response.data.message) {
      alert(error.response.data.message)
      fetchSeatMap()
      selectedSeats.value = []
    } else {
      alert('Đã xảy ra lỗi trong quá trình xử lý đặt vé.')
    }
  } finally {
    isBooking.value = false
  }
}

// Định dạng ngày giờ hiển thị
const formatDateTime = (timeString) => {
  if (!timeString) return ''
  const date = new Date(timeString)
  const time = date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
  const d = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
  return `${time} - Ngày ${d}`
}

onMounted(() => {
  fetchSeatMap()
})
</script>
<template>
  <div class="min-h-screen bg-[#0d0e12] py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-7xl mx-auto">

      <!-- Trạng thái Loading -->
      <div v-if="isLoading" class="text-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
        <p class="text-gray-400 mt-4">Đang tải sơ đồ phòng chiếu...</p>
      </div>
      <!-- Trạng thái Error -->
      <div v-else-if="errorMessage" class="text-center py-16 bg-[#15171e] rounded-2xl border border-red-500/20 max-w-xl mx-auto">
        <p class="text-red-400 mb-4">{{ errorMessage }}</p>
        <button @click="fetchSeatMap" class="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-2 rounded-xl transition-colors">
          Tải lại sơ đồ
        </button>
      </div>
      <!-- Layout Đặt vé chính thức -->
      <div v-else-if="showtimeData" class="flex flex-col lg:flex-row gap-8">

        <!-- BÊN TRÁI: Sơ đồ ghế ngồi & Chú thích -->
        <div class="flex-grow bg-[#15171e] rounded-3xl border border-gray-800 p-6 md:p-8 flex flex-col items-center">

          <!-- Màn hình chiếu phim giả lập -->
          <div class="w-full max-w-[600px] mb-16 text-center relative">
            <div class="text-[10px] uppercase tracking-[0.25em] text-gray-500 mb-4">Màn hình chiếu</div>
            <div class="h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent rounded-full shadow-[0_0_20px_rgba(168,85,247,0.8)]"></div>
          </div>
          <!-- Khu vực Ghế -->
          <div class="w-full overflow-x-auto pb-4 flex justify-center">
            <div class="flex flex-col gap-3 min-w-[500px]">
              <!-- Lặp qua từng hàng ghế -->
              <div v-for="(rowSeats, rowName) in rows" :key="rowName" class="flex items-center gap-3">
                <!-- Tên hàng bên trái -->
                <span class="w-5 text-sm font-bold text-gray-500 text-center shrink-0">{{ rowName }}</span>

                <!-- Danh sách ghế trong hàng -->
                <div class="flex gap-2">
                  <button
                    v-for="seat in rowSeats"
                    :key="seat.id"
                    @click="toggleSeatSelection(seat)"
                    :disabled="seat.status === 'sold' || seat.status === 'hold'"
                    :title="`Ghế ${seat.row}${seat.number} (${seat.seat_type})`"
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-150 cursor-pointer"
                    :class="[
                      // 1. Trạng thái đã bán / đang giữ
                      seat.status === 'sold' ? 'bg-red-950/60 border border-red-500/20 text-red-500/30 cursor-not-allowed' : '',
                      seat.status === 'hold' ? 'bg-orange-950/60 border border-orange-500/20 text-orange-500/30 cursor-not-allowed' : '',

                      // 2. Trạng thái trống (available) phân theo loại ghế
                      seat.status === 'available' && !isSeatSelected(seat.id) && seat.seat_type === 'standard'
                        ? 'bg-[#232733] border border-gray-700 text-gray-400 hover:border-purple-500 hover:text-white' : '',

                      seat.status === 'available' && !isSeatSelected(seat.id) && seat.seat_type === 'vip'
                        ? 'bg-amber-500/10 border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-black hover:border-amber-500' : '',

                      seat.status === 'available' && !isSeatSelected(seat.id) && seat.seat_type === 'couple'
                        ? 'w-18 bg-pink-500/10 border border-pink-500/40 text-pink-400 hover:bg-pink-500 hover:text-white hover:border-pink-500' : '',

                      // 3. Trạng thái Đang được chọn (Selected)
                      isSeatSelected(seat.id)
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 border border-purple-500 text-white scale-105 shadow-md shadow-purple-500/20' : ''
                    ]"
                  >
                    {{ seat.number }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <!-- Chú thích các loại ghế -->
          <div class="flex flex-wrap justify-center gap-6 mt-12 pt-8 border-t border-gray-800 w-full text-xs">
            <div class="flex items-center gap-2">
              <span class="w-4 h-4 rounded bg-[#232733] border border-gray-700"></span>
              <span class="text-gray-400">Ghế thường</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-4 h-4 rounded bg-amber-500/10 border border-amber-500/40"></span>
              <span class="text-amber-500 font-semibold">Ghế VIP (+20k)</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-8 h-4 rounded bg-pink-500/10 border border-pink-500/40"></span>
              <span class="text-pink-400 font-semibold">Ghế đôi (+50k)</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-4 h-4 rounded bg-gradient-to-r from-purple-600 to-pink-600"></span>
              <span class="text-white">Ghế bạn đang chọn</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-4 h-4 rounded bg-red-950/60 border border-red-500/20 text-red-500/30 flex items-center justify-center font-bold">X</span>
              <span class="text-gray-500">Ghế đã bán</span>
            </div>
          </div>
        </div>
        <!-- BÊN PHẢI: Bảng thanh toán & Tóm tắt đặt vé (Sidebar) -->
        <div class="w-full lg:w-[380px] bg-[#15171e] rounded-3xl border border-gray-800 p-6 md:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden shrink-0">
          <div class="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-600 rounded-full blur-[80px] opacity-15 pointer-events-none"></div>

          <div class="space-y-6 relative z-10">
            <!-- Tên phim và ảnh Poster -->
            <div class="flex gap-4 pb-6 border-b border-gray-800">
              <div class="w-16 h-24 rounded-lg overflow-hidden bg-gray-900 border border-gray-700 shrink-0">
                <img v-if="showtimeData.movie_poster" :src="showtimeData.movie_poster" class="w-full h-full object-cover" />
              </div>
              <div>
                <h3 class="font-bold text-white text-lg line-clamp-2">{{ showtimeData.movie_title }}</h3>
                <p class="text-xs text-gray-500 mt-1">{{ showtimeData.cinema_name }}</p>
              </div>
            </div>
            <!-- Thông tin suất chiếu -->
            <div class="space-y-3 pb-6 border-b border-gray-800 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-500">Phòng chiếu:</span>
                <span class="text-white font-semibold">{{ showtimeData.room_name }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">Giờ chiếu:</span>
                <span class="text-purple-400 font-semibold">{{ formatDateTime(showtimeData.start_time) }}</span>
              </div>
            </div>
            <!-- Các ghế đã chọn -->
            <div class="space-y-3 pb-6 border-b border-gray-800 text-sm">
              <span class="text-gray-500 block mb-1">Ghế đã chọn:</span>
              <div v-if="selectedSeats.length > 0" class="flex flex-wrap gap-2">
                <span
                  v-for="seat in selectedSeats"
                  :key="seat.id"
                  class="bg-purple-600/20 border border-purple-500/30 text-purple-400 text-xs font-bold px-2.5 py-1.5 rounded-lg"
                >
                  {{ seat.row }}{{ seat.number }}
                </span>
              </div>
              <span v-else class="text-gray-600 italic">Chưa chọn ghế nào.</span>
            </div>
            <!-- Tổng tiền -->
            <div class="flex justify-between items-end pt-2">
              <span class="text-gray-400 text-sm">Tổng cộng:</span>
              <span class="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                {{ totalPrice.toLocaleString('vi-VN') }}đ
              </span>
            </div>
          </div>
          <!-- Nút Đặt Vé -->
          <button
            @click="handleBookTickets"
            :disabled="selectedSeats.length === 0 || isBooking"
            class="w-full mt-8 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 relative z-10 cursor-pointer"
          >
            <svg v-if="isBooking" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isBooking ? 'Đang tiến hành đặt...' : 'Xác nhận Đặt Vé' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
