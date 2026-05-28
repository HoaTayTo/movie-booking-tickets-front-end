<script setup>
import { ref, onMounted } from 'vue'
import api from '@/utils/api' // Import Axios instance

// Khởi tạo các trạng thái phản hồi (reactive states)
const movies = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// Hàm gọi API lấy danh sách phim từ Laravel Backend
const fetchMovies = async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''

    // Gọi API route: GET /api/movies
    const response = await api.get('/movies')

    // Laravel Resource bọc dữ liệu trong trường 'data'
    movies.value = response.data
  } catch (error) {
    console.error('Lỗi khi tải danh sách phim:', error)
    errorMessage.value = 'Không thể kết nối với máy chủ. Vui lòng thử lại sau.'
  } finally {
    isLoading.value = false
  }
}

// Chạy hàm fetchMovies ngay khi trang Home được hiển thị
onMounted(() => {
  fetchMovies()
})
</script>

<template>
  <div class="min-h-screen bg-[#0d0e12] py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-7xl mx-auto">

      <!-- Tiêu đề & Giới thiệu -->
      <div class="mb-12 text-center md:text-left relative">
        <div class="absolute -top-16 -left-16 w-48 h-48 bg-purple-600 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>
        <h2 class="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span class="w-1.5 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full inline-block"></span>
          Phim Đang Chiếu
        </h2>
        <p class="mt-2 text-gray-400">Chọn bộ phim yêu thích của bạn và đặt vé xem ngay hôm nay</p>
      </div>

      <!-- Trạng thái Đang tải (Loading Skeleton) -->
      <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <div v-for="i in 4" :key="i" class="bg-[#15171e] rounded-2xl border border-gray-800 p-4 animate-pulse">
          <div class="aspect-[2/3] bg-gray-800 rounded-xl mb-4"></div>
          <div class="h-5 bg-gray-800 rounded w-3/4 mb-2.5"></div>
          <div class="h-4 bg-gray-800 rounded w-1/2"></div>
        </div>
      </div>

      <!-- Trạng thái Lỗi kết nối -->
      <div v-else-if="errorMessage" class="text-center py-16 bg-[#15171e] rounded-2xl border border-red-500/20 max-w-xl mx-auto">
        <p class="text-red-400 mb-4">{{ errorMessage }}</p>
        <button @click="fetchMovies" class="cursor-pointer bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-2 rounded-xl transition-colors">
          Thử lại
        </button>
      </div>

      <!-- Danh sách phim thực tế -->
      <div v-else-if="movies.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <!-- Chuyển thẻ cha từ div thành router-link để click được toàn bộ card -->
        <router-link
          v-for="movie in movies"
          :key="movie.id"
          :to="{ name: 'movie-detail', params: { id: movie.id } }"
          class="group bg-[#15171e] rounded-2xl border border-gray-800 overflow-hidden hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300 flex flex-col cursor-pointer"
        >
          <!-- Ảnh Poster của phim -->
          <div class="relative aspect-[2/3] overflow-hidden bg-gray-900">
            <!-- Nếu có poster_url từ Laravel, hiển thị ảnh -->
            <img
              v-if="movie.poster_url"
              :src="movie.poster_url"
              :alt="movie.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <!-- Nếu không có ảnh, hiển thị placeholder -->
            <div v-else class="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 text-gray-500 p-4 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
              <span class="text-xs font-semibold uppercase tracking-wider">No Poster</span>
            </div>

            <!-- Lớp phủ khi hover (Overlay) -->
            <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <span class="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-transform duration-200 transform translate-y-4 group-hover:translate-y-0 shadow-lg shadow-purple-500/20">
                Đặt Vé Ngay
              </span>
            </div>
          </div>

          <!-- Thông tin phim -->
          <div class="p-5 flex-grow flex flex-col justify-between">
            <div>
              <h3 class="font-bold text-white text-lg line-clamp-1 group-hover:text-purple-400 transition-colors" :title="movie.title">
                {{ movie.title }}
              </h3>

              <!-- Thời lượng phim -->
              <div class="flex items-center gap-1.5 mt-2 text-sm text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ movie.duration_minutes }} phút</span>
              </div>
            </div>
          </div>
        </router-link>
      </div>

      <!-- Không có phim nào trong DB -->
      <div v-else class="text-center py-20 bg-[#15171e] rounded-3xl border border-gray-800 max-w-xl mx-auto">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
        </svg>
        <h3 class="text-xl font-bold text-white mb-2">Chưa có phim nào</h3>
        <p class="text-gray-400">Bạn hãy vào cơ sở dữ liệu hoặc trang admin backend để thêm phim nhé!</p>
      </div>

    </div>
  </div>
</template>
