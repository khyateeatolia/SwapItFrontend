import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

export interface Listing {
  listingId: string
  seller: string
  school?: string
  title: string
  description: string
  photos: string[]
  tags: string[]
  minAsk: number | null
  status: 'Active' | 'Sold' | 'Withdrawn'
  createdAt: string
  currentHighestBid: number | null
  condition?: 'new_with_tags' | 'pre_owned' | 'washed'
}

export const useListingsStore = defineStore('listings', () => {
  const listings = ref<Listing[]>([])
  const currentListing = ref<Listing | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchLatest(school: string, n: number = 20, filters?: {
    tags?: string[]
    minPrice?: number
    maxPrice?: number
  }) {
    if (!school) {
      error.value = 'School is required'
      return
    }
    loading.value = true
    error.value = null
    try {
      const response = await api.callConcept('Feed', 'getLatest', { school, n, filters })
      listings.value = response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch listings'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function fetchListing(listingId: string) {
    loading.value = true
    error.value = null
    try {
      const response = await api.callConcept('ItemListing', 'getListing', { listingId })
      currentListing.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch listing'
      console.error(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchByTag(school: string, tag: string, n: number = 20) {
    if (!school) {
      error.value = 'School is required'
      return
    }
    loading.value = true
    error.value = null
    try {
      const response = await api.callConcept('Feed', 'getByTag', { school, tag, n })
      listings.value = response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to filter by tag'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function fetchByPrice(school: string, min?: number, max?: number, n: number = 20) {
    if (!school) {
      error.value = 'School is required'
      return
    }
    loading.value = true
    error.value = null
    try {
      const response = await api.callConcept('Feed', 'getByPrice', { school, minPrice: min, maxPrice: max, n })
      listings.value = response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to filter by price'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function fetchByMultipleTags(school: string, tags: string[], n: number = 20) {
    if (!school) {
      error.value = 'School is required'
      return
    }
    loading.value = true
    error.value = null
    try {
      const response = await api.callConcept('Feed', 'getByMultipleTags', { school, tags, n })
      listings.value = response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to filter by tags'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    listings,
    currentListing,
    loading,
    error,
    fetchLatest,
    fetchListing,
    fetchByTag,
    fetchByPrice,
    clearError
  }
})


