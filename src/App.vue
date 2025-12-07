<template>
  <div id="app">
    <nav class="navbar" v-if="authStore.userId">
      <div class="nav-container">
        <!-- Logo -->
        <router-link to="/feed" class="nav-brand">SwapIt</router-link>
        
        <!-- Centered Search Bar with Autocomplete -->
        <div class="search-container">
          <span class="search-icon"></span>
          <input 
            type="text" 
            placeholder="Search for items, brands, and more..."
            class="nav-search"
            v-model="searchQuery"
            @input="handleSearchInput"
            @keyup.enter="handleGlobalSearch"
            @keydown.down.prevent="navigateSuggestion(1)"
            @keydown.up.prevent="navigateSuggestion(-1)"
            @focus="showSuggestions = suggestions.length > 0"
            @blur="hideSuggestionsDelayed"
            autocomplete="off"
          />
          <!-- Autocomplete Dropdown -->
          <div v-if="showSuggestions && suggestions.length > 0" class="suggestions-dropdown">
            <div
              v-for="(suggestion, index) in suggestions"
              :key="suggestion.listingId"
              class="suggestion-item"
              :class="{ active: selectedIndex === index }"
              @mousedown.prevent="selectSuggestion(suggestion)"
              @mouseenter="selectedIndex = index"
            >
              <span class="suggestion-title">{{ suggestion.title }}</span>
              <span v-if="suggestion.minAsk" class="suggestion-price">${{ suggestion.minAsk }}</span>
            </div>
          </div>
        </div>
        
        <!-- Right Nav -->
        <div class="nav-links">
          <router-link to="/feed" class="nav-link">Buy</router-link>
          <router-link to="/create" class="nav-link">Sell</router-link>
          <div class="profile-dropdown">
            <button class="profile-btn" @click="toggleDropdown">
              <span>Profile</span>
              <svg class="profile-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="white">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </button>
            <div v-if="showDropdown" class="dropdown-menu" @click="showDropdown = false">
              <router-link :to="`/profile/${authStore.userId}`" class="dropdown-item">
                View Profile
              </router-link>
              <router-link to="/messages" class="dropdown-item">
                Messages
              </router-link>
              <button @click="logout" class="dropdown-item">
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
    <main class="main-content" :class="{ 'auth-layout': !authStore.userId }">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import api from './utils/api'

interface Suggestion {
  listingId: string
  title: string
  minAsk?: number
}

const router = useRouter()
const authStore = useAuthStore()
const showDropdown = ref(false)
const searchQuery = ref('')

// Autocomplete state
const suggestions = ref<Suggestion[]>([])
const showSuggestions = ref(false)
const selectedIndex = ref(-1)
let debounceTimer: ReturnType<typeof setTimeout> | null = null

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

const closeDropdown = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.profile-dropdown')) {
    showDropdown.value = false
  }
}

// Handle search input with debounce
const handleSearchInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  
  if (!searchQuery.value.trim() || searchQuery.value.length < 2) {
    suggestions.value = []
    showSuggestions.value = false
    return
  }
  
  debounceTimer = setTimeout(async () => {
    await fetchSuggestions()
  }, 300)
}

// Fetch suggestions from backend
const fetchSuggestions = async () => {
  if (!authStore.school || !searchQuery.value.trim()) return
  
  try {
    const response = await api.callConcept('Feed', 'search', {
      school: authStore.school,
      query: searchQuery.value.trim(),
      n: 6
    })
    suggestions.value = response.data || []
    showSuggestions.value = suggestions.value.length > 0
    selectedIndex.value = -1
  } catch (err) {
    console.error('Failed to fetch suggestions:', err)
  }
}

// Navigate through suggestions with arrow keys
const navigateSuggestion = (direction: number) => {
  if (suggestions.value.length === 0) return
  
  selectedIndex.value += direction
  
  if (selectedIndex.value < 0) {
    selectedIndex.value = suggestions.value.length - 1
  } else if (selectedIndex.value >= suggestions.value.length) {
    selectedIndex.value = 0
  }
}

// Select a suggestion and navigate to it
const selectSuggestion = (suggestion: Suggestion) => {
  showSuggestions.value = false
  suggestions.value = []
  searchQuery.value = ''
  router.push(`/listing/${suggestion.listingId}`)
}

// Hide suggestions with delay (allows click to register)
const hideSuggestionsDelayed = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const handleGlobalSearch = () => {
  showSuggestions.value = false
  suggestions.value = []
  
  // If a suggestion is selected, go to it
  if (selectedIndex.value >= 0 && suggestions.value[selectedIndex.value]) {
    selectSuggestion(suggestions.value[selectedIndex.value])
    return
  }
  
  if (searchQuery.value.trim()) {
    router.push({ path: '/feed', query: { search: searchQuery.value } })
    searchQuery.value = ''
  }
}

const logout = () => {
  showDropdown.value = false
  authStore.logout()
  router.push('/')
}

// Verify stored auth on app load
onMounted(async () => {
  if (authStore.isAuthenticated()) {
    await authStore.verifyStoredAuth()
  }
  document.addEventListener('click', closeDropdown)
})

onUnmounted(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>

<style>
/* Bubbly, playful Nunito font */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary-color: #4F46E5;
  --primary-hover: #4338CA;
  --secondary-color: #F59E0B;
  --accent-color: #10B981;
  --danger-color: #EF4444;
  --background: #F8F8F8;
  --white: #FFFFFF;
  --gray-50: #F9FAFB;
  --gray-100: #F3F4F6;
  --gray-200: #E5E7EB;
  --gray-300: #D1D5DB;
  --gray-400: #9CA3AF;
  --gray-500: #6B7280;
  --gray-600: #4B5563;
  --gray-700: #374151;
  --gray-800: #1F2937;
  --gray-900: #111827;
  --radius-sm: 0.5rem;
  --radius-md: 0.75rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}

body {
  font-family: 'Quicksand', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--background);
  color: var(--gray-700);
  line-height: 1.6;
}

/* ===== NAVBAR ===== */
.navbar {
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--gray-200);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  align-items: center;
  gap: 2rem;
}

.nav-brand {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary-color);
  text-decoration: none;
  letter-spacing: -0.5px;
}

/* Search Bar */
.search-container {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--gray-100);
  border-radius: var(--radius-full);
  padding: 0.5rem 1rem;
  border: 1px solid var(--gray-200);
  max-width: 500px;
  margin: 0 auto;
  width: 100%;
  transition: all 0.2s;
}

.search-container:focus-within {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.search-icon {
  color: var(--gray-400);
  margin-right: 0.5rem;
}

.nav-search {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 0.9375rem;
  color: var(--gray-900);
  outline: none;
  font-family: inherit;
}

.nav-search::placeholder {
  color: var(--gray-400);
}

/* Suggestions Dropdown */
.suggestions-dropdown {
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  right: 0;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  z-index: 200;
  max-height: 300px;
  overflow-y: auto;
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background-color 0.15s;
  border-bottom: 1px solid var(--gray-100);
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover,
.suggestion-item.active {
  background-color: var(--gray-50);
}

.suggestion-title {
  font-weight: 500;
  color: var(--gray-800);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.suggestion-price {
  font-size: 0.875rem;
  color: var(--primary-color);
  font-weight: 600;
  margin-left: 0.75rem;
}

/* Nav Links */
.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  justify-content: flex-end;
}

.nav-link {
  color: var(--gray-600);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9375rem;
  transition: color 0.2s;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--primary-color);
}

/* Profile Button */
.profile-dropdown {
  position: relative;
}

.profile-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-full);
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  font-family: inherit;
  transition: all 0.2s;
}

.profile-btn:hover {
  background: var(--primary-hover);
}

.profile-icon {
  font-size: 1rem;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  background: var(--white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  min-width: 180px;
  z-index: 200;
  overflow: hidden;
  border: 1px solid var(--gray-200);
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 0.75rem 1rem;
  text-decoration: none;
  color: var(--gray-700);
  font-weight: 500;
  font-family: inherit;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.dropdown-item:hover {
  background-color: var(--gray-50);
  color: var(--primary-color);
}

/* ===== MAIN CONTENT ===== */
.main-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  min-height: calc(100vh - 80px);
}

.main-content.auth-layout {
  padding: 0;
  margin: 0;
  max-width: none;
  min-height: 100vh;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .nav-container {
    grid-template-columns: 1fr;
    gap: 1rem;
    text-align: center;
  }
  
  .search-container {
    order: 3;
  }
  
  .nav-links {
    justify-content: center;
  }
  
  .main-content {
    padding: 1rem;
  }
}
</style>
