<script setup>
import { ref, computed, onMounted  } from 'vue';
import api from '@/utils/api';
import { useRoute } from 'vue-router';

const route = useRoute()
const movie = ref('')
const isLoading = ref(true)
const errorMessage = ref('')

const fetchMovieDetail  = async()=>{
  try{
    isLoading.value = true
    errorMessage.value = ''

    const response = await api.get(`/movies/${route.params.id}`)

    movie.value = response.data

  }catch(error){
     console.error('Lỗi khi tải chi tiết phim:', error)
      errorMessage.value = 'Không thể tải thông tin chi tiết phim.'
  }finally{
      isLoading.value = false
  }
}
const formatTime = (timeString) => {
  const date = new Date(timeString)
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
}
const formatDate = (timeString)=>{
  const date = new Date(timeString)
  return date.toLocaleDateString('vi-VN',{day:'2-digit', month:"2-digit"})
}

const groupedShowtimes = computed(()=>{
  if(!movie.value||!movie.value.showtimes) return {}

  const groups = {}

  movie.value.showtimes.forEach(showtime => {
    const cinemaName = showtime.room?.cinema_name || 'Rạp chưa xác định'
    if (!groups[cinemaName]) {
      groups[cinemaName] = []
    }
    groups[cinemaName].push(showtime)
  })

  return groups

})
  onMounted(() => {
    fetchMovieDetail()
  })

</script>
<template>
  <div class="min-h-screen bg-[#0d0e12] py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-6xl mx-auto">

      <!-- Trạng thái Đang tải -->
      <div v-if="isLoading" class="text-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
        <p class="text-gray-400 mt-4">Đang tải thông tin phim...</p>
      </div>
      <!-- Trạng thái Lỗi -->
      <div v-else-if="errorMessage" class="text-center py-16 bg-[#15171e] rounded-2xl border border-red-500/20 max-w-xl mx-auto">
        <p class="text-red-400 mb-4">{{ errorMessage }}</p>
        <router-link :to="{ name: 'home' }" class="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-2 rounded-xl transition-colors">
          Quay lại trang chủ
        </router-link>
      </div>
      <!-- Hiển thị chi tiết phim -->
      <div v-else-if="movie" class="space-y-12">

        <!-- Khối thông tin Phim (Poster + Details) -->
        <div class="flex flex-col md:flex-row gap-8 bg-[#15171e] rounded-3xl border border-gray-800 p-6 md:p-8 relative overflow-hidden shadow-2xl">
          <!-- Hiệu ứng màu nền ảo diệu -->
          <div class="absolute -top-24 -left-24 w-72 h-72 bg-purple-600 rounded-full blur-[120px] opacity-15 pointer-events-none"></div>
          <!-- Cột trái: Poster -->
          <div class="w-full md:w-1/3 max-w-[320px] mx-auto md:mx-0 shrink-0">
            <div class="aspect-[2/3] rounded-2xl overflow-hidden border border-gray-700 shadow-xl bg-gray-900">
              <img
                v-if="movie.poster_url"
                :src="movie.poster_url"
                :alt="movie.title"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex flex-col items-center justify-center text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
                <span>No Poster</span>
              </div>
            </div>
          </div>
          <!-- Cột phải: Thông tin chữ -->
          <div class="flex-grow flex flex-col justify-between relative z-10">
            <div>
              <h1 class="text-3xl md:text-4xl font-extrabold text-white mb-4">{{ movie.title }}</h1>

              <!-- Badges thời lượng & ngày phát hành -->
              <div class="flex flex-wrap gap-3 mb-6">
                <span class="bg-purple-600/15 border border-purple-500/30 text-purple-400 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {{ movie.duration_minutes }} phút
                </span>
                <span class="bg-pink-600/15 border border-pink-500/30 text-pink-400 text-xs font-semibold px-3 py-1 rounded-full">
                  Khởi chiếu: {{ movie.release_date }}
                </span>
              </div>
              <!-- Nội dung tóm tắt -->
              <div class="space-y-2">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-purple-400">Tóm tắt nội dung</h3>
                <p class="text-gray-300 leading-relaxed text-sm md:text-base">
                  {{ movie.description || 'Chưa có tóm tắt nội dung cho phim này.' }}
                </p>
              </div>
            </div>
          </div>
        </div>
        <!-- Khối Lịch Chiếu (Showtimes) -->
        <div class="bg-[#15171e] rounded-3xl border border-gray-800 p-6 md:p-8 shadow-2xl">
          <h2 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <span class="w-1.5 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full inline-block"></span>
            Lịch Chiếu & Đặt Vé
          </h2>
          <div v-if="Object.keys(groupedShowtimes).length > 0" class="space-y-8">
            <!-- Duyệt qua từng Rạp chiếu -->
            <div
              v-for="(showtimesList, cinemaName) in groupedShowtimes"
              :key="cinemaName"
              class="border-b border-gray-800 last:border-0 pb-6 last:pb-0"
            >
              <h3 class="text-lg font-bold text-purple-400 mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                {{ cinemaName }}
              </h3>
              <!-- Danh sách suất chiếu dưới dạng nút bấm -->
              <div class="flex flex-wrap gap-4">
                <router-link
                  v-for="showtime in showtimesList"
                  :key="showtime.id"
                  :to="{ name: 'booking', params: { showtimeId: showtime.id } }"
                  class="group flex flex-col items-center bg-[#1b1e26] border border-gray-700 hover:border-purple-500 rounded-xl px-5 py-3 transition-all duration-200 hover:shadow-md hover:shadow-purple-500/5"
                >
                  <!-- Giờ chiếu nổi bật -->
                  <span class="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">
                    {{ formatTime(showtime.start_time) }}
                  </span>
                  <!-- Ngày chiếu và phòng -->
                  <span class="text-[11px] text-gray-500 mt-1 font-medium">
                    Ngày {{ formatDate(showtime.start_time) }} - {{ showtime.room?.name || 'Phòng chiếu' }}
                  </span>
                  <!-- Giá vé cơ bản -->
                  <span class="text-xs text-pink-500 font-semibold mt-1">
                    {{ Number(showtime.base_price).toLocaleString('vi-VN') }}đ
                  </span>
                </router-link>
              </div>
            </div>
          </div>
          <!-- Nếu không có suất chiếu nào -->
          <div v-else class="text-center py-12">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-gray-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p class="text-gray-400">Hiện tại chưa có lịch chiếu nào cho bộ phim này.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
