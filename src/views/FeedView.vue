<template>
  <div class="feed-view">

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-group">
        <label class="filter-label">Category</label>
        <select v-model="selectedCategory" class="filter-select">
          <option value="">All</option>
          <option value="tops">Tops</option>
          <option value="bottoms">Bottoms</option>
          <option value="outerwear">Outerwear</option>
          <option value="dresses">Dresses</option>
          <option value="activewear">Activewear</option>
          <option value="formalwear">Formalwear</option>
          <option value="ethnicwear">Ethnicwear</option>
          <option value="occasionwear">Occasionwear</option>
          <option value="footwear">Footwear</option>
          <option value="accessories">Accessories</option>
          <option value="others">Others</option>
        </select>
      </div>
      
      <div class="filter-divider"></div>
      
      <div class="filter-group">
        <label class="filter-label">Condition</label>
        <select v-model="selectedCondition" class="filter-select">
          <option value="">Any</option>
          <option value="new_with_tags">New with Tags</option>
          <option value="pre_owned">Pre-owned</option>
          <option value="washed">Washed</option>
        </select>
      </div>
      
      <div class="filter-divider"></div>
      
      <div class="filter-group price-filter">
        <label class="filter-label">Price Range</label>
        <div class="range-slider-container">
          <span class="price-value">${{ priceMin }}</span>
          <div class="range-slider-track">
            <div 
              class="range-slider-progress" 
              :style="{ left: (priceMin / 500) * 100 + '%', right: (100 - (priceMax / 500) * 100) + '%' }"
            ></div>
            <input 
              type="range" 
              v-model.number="priceMin" 
              min="0" 
              max="500"
              step="10"
              class="range-input range-min"
              @input="ensureMinMax"
            />
            <input 
              type="range" 
              v-model.number="priceMax" 
              min="0" 
              max="500"
              step="10"
              class="range-input range-max"
              @input="ensureMinMax"
            />
          </div>
          <span class="price-value">${{ priceMax }}</span>
        </div>
      </div>
      
      <div class="filter-divider"></div>
      
      <button @click="clearFilters" class="clear-filters-btn">
        Clear Filters
      </button>
    </div>

    <!-- Loading/Error States -->
    <div v-if="listingsStore.loading || searching" class="loading-state">
      <div class="spinner"></div>
      <p>{{ searching ? 'Searching...' : 'Loading listings...' }}</p>
    </div>

    <div v-else-if="listingsStore.error" class="error-state">
      <p>{{ listingsStore.error }}</p>
      <button @click="authStore.school && listingsStore.fetchLatest(authStore.school)" class="retry-btn">
        Try Again
      </button>
    </div>

    <div v-else-if="filteredListings.length === 0" class="empty-state">
      <div class="empty-icon"></div>
      <h3>No listings found</h3>
      <p>Try adjusting your filters or be the first to <router-link to="/create">create a listing</router-link>!</p>
    </div>

    <!-- Listings Grid -->
    <div v-else class="listings-grid">
      <ListingCard
        v-for="listing in filteredListings"
        :key="listing.listingId"
        :listing="listing"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useListingsStore, type Listing } from '@/stores/listings'
import { useAuthStore } from '@/stores/auth'
import ListingCard from '@/components/ListingCard.vue'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()
const listingsStore = useListingsStore()
const authStore = useAuthStore()

// Filter state
const selectedCategory = ref('')
const selectedCondition = ref('')
const priceMin = ref(0)
const priceMax = ref(500)
const searching = ref(false)

// Search mode detection
const isSearchMode = computed(() => !!route.query.search)
const currentSearchTerm = computed(() => route.query.search as string || '')

// Clear search and return to full feed
const clearSearch = async () => {
  router.push('/feed')
  if (authStore.school) {
    await listingsStore.fetchLatest(authStore.school)
  }
}

// Computed filtered listings
const filteredListings = computed(() => {
  let listings = listingsStore.listings
  
  // Filter by category (check tags)
  if (selectedCategory.value) {
    listings = listings.filter(l => 
      l.tags?.some(tag => tag.toLowerCase().includes(selectedCategory.value.toLowerCase()))
    )
  }
  
  // Filter by condition
  if (selectedCondition.value) {
    listings = listings.filter(l => l.condition === selectedCondition.value)
  }
  
  // Filter by price
  listings = listings.filter(l => {
    const price = l.currentHighestBid || l.minAsk || 0
    return price >= priceMin.value && price <= priceMax.value
  })
  
  return listings
})

const clearFilters = () => {
  selectedCategory.value = ''
  selectedCondition.value = ''
  priceMin.value = 0
  priceMax.value = 500
}

// Ensure min doesn't exceed max and vice versa
const ensureMinMax = () => {
  if (priceMin.value > priceMax.value) {
    const temp = priceMin.value
    priceMin.value = priceMax.value
    priceMax.value = temp
  }
}

// Handle search from header and back navigation
watch(() => route.query.search, async (searchTerm, oldSearchTerm) => {
  if (searchTerm && authStore.school) {
    // Search mode: fetch search results
    searching.value = true
    try {
      const response = await api.callConcept('Feed', 'search', {
        school: authStore.school,
        query: searchTerm as string,
        n: 50
      })
      listingsStore.listings = response.data || []
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      searching.value = false
    }
  } else if (!searchTerm && oldSearchTerm && authStore.school) {
    // Back from search: refetch all listings
    await listingsStore.fetchLatest(authStore.school)
  }
}, { immediate: true })

onMounted(async () => {
  if (authStore.school && !route.query.search) {
    await listingsStore.fetchLatest(authStore.school)
  }
})
</script>

<style scoped>
.feed-view {
  max-width: 100%;
}

/* Search Results Banner */
.search-results-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%);
  border-radius: var(--radius-lg, 1rem);
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
}

.search-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.search-label {
  color: var(--gray-600);
  font-size: 0.9375rem;
}

.search-term {
  color: var(--primary-color, #4F46E5);
  font-weight: 600;
  font-size: 1rem;
}

.results-count {
  color: var(--gray-500);
  font-size: 0.875rem;
}

.back-to-feed-btn {
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  cursor: pointer;
  font-weight: 600;
  color: var(--gray-700);
  font-size: 0.875rem;
  font-family: inherit;
  transition: all 0.2s;
}

.back-to-feed-btn:hover {
  background: var(--gray-100);
  border-color: var(--gray-400);
}

/* Filter Bar */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 1rem 0;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.filter-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
  white-space: nowrap;
}

.filter-select {
  padding: 0.5rem 2rem 0.5rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-full, 9999px);
  background-color: var(--white, #fff);
  font-size: 0.875rem;
  font-family: inherit;
  color: var(--gray-700);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236B7280' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  box-shadow: var(--shadow-sm);
}

.filter-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.filter-divider {
  width: 1px;
  height: 1.5rem;
  background-color: var(--gray-300);
}

.price-filter {
  gap: 0.75rem;
}

/* Dual Range Slider */
.range-slider-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.price-value {
  font-size: 0.875rem;
  color: var(--gray-600);
  min-width: 2.5rem;
  font-weight: 500;
}

.range-slider-track {
  position: relative;
  width: 180px;
  height: 4px;
  background: var(--gray-200);
  border-radius: 9999px;
}

.range-slider-progress {
  position: absolute;
  height: 100%;
  background: var(--primary-color, #4F46E5);
  border-radius: 9999px;
}

.range-input {
  position: absolute;
  width: 100%;
  height: 4px;
  top: 0;
  left: 0;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  pointer-events: none;
  cursor: pointer;
}

.range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  background: var(--primary-color, #4F46E5);
  border-radius: 50%;
  cursor: pointer;
  pointer-events: auto;
  border: 3px solid white;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  transition: transform 0.15s;
}

.range-input::-webkit-slider-thumb:hover {
  transform: scale(1.1);
}

.range-input::-moz-range-thumb {
  width: 20px;
  height: 20px;
  background: var(--primary-color, #4F46E5);
  border-radius: 50%;
  cursor: pointer;
  pointer-events: auto;
  border: 3px solid white;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.clear-filters-btn {
  padding: 0.5rem 1rem;
  background: none;
  border: none;
  color: var(--gray-600);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: color 0.2s;
}

.clear-filters-btn:hover {
  color: var(--primary-color);
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  color: var(--gray-500);
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--gray-200);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  text-align: center;
  padding: 3rem;
  color: var(--danger-color);
}

.retry-btn {
  margin-top: 1rem;
  padding: 0.75rem 1.5rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}

.retry-btn:hover {
  background: var(--primary-hover, #4338CA);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--gray-500);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.25rem;
  color: var(--gray-700);
  margin-bottom: 0.5rem;
}

.empty-state a {
  color: var(--primary-color);
  font-weight: 600;
}

/* Listings Grid */
.listings-grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 1.5rem 1.25rem;
}

@media (min-width: 640px) {
  .listings-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .listings-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1280px) {
  .listings-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .filter-group {
    justify-content: space-between;
  }
  
  .filter-divider {
    display: none;
  }
  
  .filter-select {
    flex: 1;
  }
}
</style>
