<script setup>
import Navbar from './components/Navbar.vue';
</script>

<template>
  <div class="min-h-screen bg-[#0d0e12] text-gray-100 flex flex-col">
    <Navbar />
    <main class="flex-grow">
      <router-view />
    </main>
  </div>
</template>

<style scoped></style>
