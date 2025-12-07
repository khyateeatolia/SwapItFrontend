<template>
  <div class="filter-bar">
    <div class="filter-section">
      <label for="tag-filter">Filter by Tag:</label>
      <select
        id="tag-filter"
        v-model="selectedTag"
        @change="handleTagFilter"
        class="filter-select"
      >
        <option value="">All Tags</option>
        <option v-for="tag in availableTags" :key="tag" :value="tag">
          {{ tag }}
        </option>
      </select>
    </div>

    <div class="filter-section">
      <label for="min-price">Min Price: ${{ minPrice }}</label>
      <input
        id="min-price"
        v-model.number="minPrice"
        type="range"
        min="0"
        max="100"
        step="5"
        @input="handlePriceFilter"
        class="filter-range"
      />
    </div>

    <div class="filter-section">
      <label for="max-price">Max Price: ${{ maxPrice }}</label>
      <input
        id="max-price"
        v-model.number="maxPrice"
        type="range"
        min="0"
        max="200"
        step="5"
        @input="handlePriceFilter"
        class="filter-range"
      />
    </div>

    <button @click="clearFilters" class="btn-clear">Clear Filters</button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useListingsStore } from '@/stores/listings'

const listingsStore = useListingsStore()

const selectedTag = ref('')
const minPrice = ref(0)
const maxPrice = ref(200)

const availableTags = [
  'Tops',
  'Bottoms',
  'Outerwear',
  'Shoes',
  'Accessories',
  'Dresses',
  'Clothing'
]

const handleTagFilter = async () => {
  if (selectedTag.value) {
    await listingsStore.fetchByTag(selectedTag.value)
  } else {
    await listingsStore.fetchLatest(20, {
      minPrice: minPrice.value > 0 ? minPrice.value : undefined,
      maxPrice: maxPrice.value < 200 ? maxPrice.value : undefined
    })
  }
}

const handlePriceFilter = async () => {
  if (minPrice.value > 0 || maxPrice.value < 200) {
    await listingsStore.fetchByPrice(
      minPrice.value > 0 ? minPrice.value : undefined,
      maxPrice.value < 200 ? maxPrice.value : undefined
    )
  } else if (!selectedTag.value) {
    await listingsStore.fetchLatest()
  }
}

const clearFilters = async () => {
  selectedTag.value = ''
  minPrice.value = 0
  maxPrice.value = 200
  await listingsStore.fetchLatest()
}
</script>

<style scoped>
.filter-bar {
  background: white;
  padding: 1.5rem;
  border-radius: 0;
  border: 2px solid var(--gray-900);
  margin-bottom: 2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 150px;
}

.filter-section label {
  font-weight: 500;
  color: var(--gray-700);
  font-size: 0.875rem;
}

.filter-select {
  padding: 0.5rem;
  border: 2px solid var(--gray-900);
  border-radius: 0;
  font-size: 1rem;
  cursor: pointer;
  transition: border-color 0.2s;
  background: white;
}

.filter-select:focus {
  outline: none;
  border-color: var(--primary-color);
}

.filter-range {
  width: 100%;
  cursor: pointer;
}

.btn-clear {
  padding: 0.5rem 1rem;
  background-color: white;
  color: var(--gray-900);
  border: 2px solid var(--gray-900);
  border-radius: 0;
  font-weight: 600;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s;
  margin-left: auto;
}

.btn-clear:hover {
  background-color: var(--gray-900);
  color: white;
}

@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-clear {
    margin-left: 0;
  }
}
</style>

