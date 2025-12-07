<template>
  <div class="listing-detail">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading listing...</p>
    </div>

    <div v-else-if="error" class="error">
      {{ error }}
      <button @click="fetchListing" class="btn-retry">Retry</button>
    </div>

    <div v-else-if="listing" class="detail-content">
      <!-- Photo Section (Left Column) -->
      <div class="photos-section">
        <div v-if="listing.photos && listing.photos.length > 1" class="photo-thumbnails">
          <div
            v-for="(photo, index) in listing.photos"
            :key="index"
            @click="currentPhoto = photo"
            :class="['thumbnail-wrapper', { active: photo === currentPhoto }]"
          >
            <img
              :src="getPhotoUrl(photo)"
              :alt="`${listing.title} ${index + 1}`"
              @error="handleImageError"
              class="thumbnail"
            />
          </div>
        </div>
        <div class="main-photo">
          <img
            v-if="hasPhoto"
            :src="getPhotoUrl(currentPhoto)" 
            :alt="listing.title"
            @error="handleImageError"
            class="photo-img"
          />
          <div v-else class="photo-placeholder">
            <span class="placeholder-icon"></span>
            <span>No Image</span>
          </div>
        </div>
      </div>

      <!-- Info Section (Right Column) -->
      <div class="info-section">
        <!-- Title -->
        <h1 class="title">{{ listing.title }}</h1>
        
        <!-- Status Badge + Seller + Date + Chat Button -->
        <div class="status-seller-row">
          <span class="status-badge" :class="`status-${listing.status.toLowerCase()}`">
            {{ listing.status }}
          </span>
          <span class="seller-text">
            Seller: 
            <router-link :to="`/profile/${listing.seller}`" class="seller-link">
              {{ sellerUsername || 'Loading...' }}
            </router-link>
          </span>
          <span class="publish-date">{{ formatPublishDate(listing.createdAt) }}</span>
          <button
            v-if="listing.status === 'Active' && authStore.isAuthenticated() && !isOwnListing"
            @click="handleStartConversation"
            class="btn-chat-small"
            title="Chat with seller"
          >
            <span class="chat-text">Chat</span>
            <svg class="chat-icon" width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>

        <!-- Description -->
        <div class="description-section">
          <h3 class="section-label">DESCRIPTION</h3>
          <p class="description-text">{{ listing.description }}</p>
        </div>

        <!-- Tags + Condition Row -->
        <div class="tags-condition-row">
          <div class="tags-group">
            <h3 class="section-label">CATEGORY</h3>
            <div class="tags-list">
              <span v-for="tag in listing.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
          <div class="divider-vertical"></div>
          <div class="condition-group">
            <h3 class="section-label">CONDITION</h3>
            <span class="condition-badge" :class="`condition-${listing.condition || 'pre_owned'}`">
              {{ formatCondition(listing.condition || 'pre_owned') }}
            </span>
          </div>
        </div>

        <!-- Place a Bid Card -->
        <div class="bid-card">
          <h2 class="bid-card-title">Place a Bid</h2>
          <div class="price-boxes">
            <div class="price-box">
              <span class="price-label">MINIMUM ASK</span>
              <span class="price-value">${{ listing.minAsk?.toFixed(2) || '0.00' }}</span>
            </div>
            <div class="price-box">
              <span class="price-label">CURRENT BID</span>
              <span class="price-value">${{ listing.currentHighestBid?.toFixed(2) || listing.minAsk?.toFixed(2) || '0.00' }}</span>
            </div>
          </div>
          
          <!-- Bid Actions Row (matching screenshot) -->
          <div v-if="!isOwnListing && listing.status === 'Active' && authStore.isAuthenticated()" class="bid-actions-row">
            <div class="bid-input-wrapper">
              <span class="dollar-sign">$</span>
              <input
                type="number"
                v-model.number="inlineBidAmount"
                :min="minimumBid"
                step="0.01"
                placeholder="Enter your bid"
                class="bid-input"
              />
            </div>
            <span 
              class="bid-btn-wrapper" 
              :class="{ 'show-tooltip': !inlineBidAmount || inlineBidAmount < minimumBid }"
              :data-tooltip="getBidButtonTooltip()"
            >
              <button 
                @click="handleInlineBid"
                :disabled="!inlineBidAmount || inlineBidAmount < minimumBid"
                class="btn-place-bid"
              >
                Place Bid
              </button>
            </span>
            <button @click="showBidLog = !showBidLog" class="btn-bid-history">
              <span></span> Bid History
            </button>
          </div>

          <!-- Owner Actions -->
          <div v-else-if="isOwnListing" class="owner-actions">
            <div v-if="bids.length > 0" class="accept-bid-section">
              <label for="accept-bid" class="accept-label">Accept Bid:</label>
              <select
                id="accept-bid"
                v-model="selectedBidId"
                @change="handleAcceptBid"
                class="select-bid"
              >
                <option value="">Select a bid...</option>
                <option
                  v-for="bid in bids"
                  :key="bid.bidId"
                  :value="bid.bidId"
                >
                  ${{ bid.amount }} by {{ bid.bidderName }}
                </option>
              </select>
            </div>
            <div class="owner-buttons">
              <button
                v-if="listing.status === 'Active'"
                @click="handleMarkSold"
                :disabled="loading"
                class="btn-mark-sold"
              >
                Mark as Sold
              </button>
              <button
                v-if="listing.status === 'Active'"
                @click="handleWithdraw"
                :disabled="loading"
                class="btn-withdraw"
              >
                Withdraw
              </button>
              <button v-if="bids.length > 0" @click="showBidLog = !showBidLog" class="btn-bid-history">
                <span></span> Bid History
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Bid Log Overlay Modal -->
      <div v-if="showBidLog" class="bid-log-overlay" @click.self="showBidLog = false">
        <div class="bid-log-modal">
          <div class="modal-header">
            <h3 class="modal-title">Bid History</h3>
            <button @click="showBidLog = false" class="close-btn">×</button>
          </div>
          <div class="modal-stats">
            <span class="stat">Total Bids: <strong>{{ bidHistory.totalBids || 0 }}</strong></span>
            <span class="stat">Highest Bid: <strong>${{ bidHistory.maxBid || 0 }}</strong></span>
          </div>
          <div class="modal-body">
            <div v-if="bidHistory.bids && bidHistory.bids.length > 0" class="bid-list">
              <div v-for="bid in bidHistory.bids" :key="bid.bidId" class="bid-item">
                <div class="bid-info">
                  <span class="bidder-name">{{ bid.bidderName }}</span>
                  <span class="bid-time">{{ formatBidTime(bid.timestamp) }}</span>
                </div>
                <span class="bid-amount">${{ bid.amount }}</span>
              </div>
            </div>
            <div v-else class="no-bids">
              No bids yet
            </div>
          </div>
        </div>
      </div>

      <!-- Mark as Sold Confirmation Modal -->
      <div v-if="showMarkSoldConfirmation" class="confirm-overlay" @click.self="showMarkSoldConfirmation = false">
        <div class="confirm-modal">
          <h3 class="modal-title">Mark as Sold?</h3>
          <p class="modal-text">Are you sure you want to mark this item as sold? This will remove it from the active feed.</p>
          <div class="modal-actions">
            <button @click="showMarkSoldConfirmation = false" class="btn-cancel">Cancel</button>
            <button @click="confirmMarkSold" class="btn-confirm-delete">Yes, Mark as Sold</button>
          </div>
        </div>
      </div>

      <!-- Success Message Modal -->
      <div v-if="showSoldSuccess" class="confirm-overlay">
        <div class="success-modal">
          <div class="success-icon"></div>
          <h3 class="modal-title">Sold!</h3>
          <p class="modal-text">Listing successfully marked as sold.</p>
        </div>
      </div>
      <!-- Withdraw Confirmation Modal -->
      <div v-if="showWithdrawConfirmation" class="confirm-overlay" @click.self="showWithdrawConfirmation = false">
        <div class="confirm-modal">
          <h3 class="modal-title">Withdraw Listing?</h3>
          <p class="modal-text">Are you sure you want to withdraw this listing? It will no longer be visible to buyers.</p>
          <div class="modal-actions">
            <button @click="showWithdrawConfirmation = false" class="btn-cancel">Cancel</button>
            <button @click="confirmWithdraw" class="btn-confirm-delete">Yes, Withdraw</button>
          </div>
        </div>
      </div>

      <!-- Withdraw Success Message Modal -->
      <div v-if="showWithdrawSuccess" class="confirm-overlay">
        <div class="success-modal">
          <div class="success-icon"></div>
          <h3 class="modal-title">Withdrawn</h3>
          <p class="modal-text">Listing successfully withdrawn.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useListingsStore } from '@/stores/listings'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const listingsStore = useListingsStore()

const listingId = computed(() => route.params.id as string)
const listing = computed(() => listingsStore.currentListing)
const loading = ref(false)
const error = ref('')
const sellerUsername = ref('')
const bids = ref<any[]>([])
const currentPhoto = ref('')
const selectedBidId = ref('')
const currentHigh = ref<{ amount: number } | null>(null)
const showBidLog = ref(false)
const imageError = ref(false)
const bidHistory = ref<{ bids: any[], maxBid: number | null, totalBids: number }>({ bids: [], maxBid: null, totalBids: 0 })

// Inline bid state
const inlineBidAmount = ref<number | null>(null)
const bidLoading = ref(false)
const bidSuccess = ref(false)
const bidError = ref('')

const minimumBid = computed(() => {
  // Any bid at or above minAsk is allowed (no need to beat current high)
  return listing.value?.minAsk || 0.01
})

const placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23E5E7EB" width="400" height="400"/%3E%3Ctext fill="%239CA3AF" font-family="sans-serif" font-size="16" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'

const hasPhoto = computed(() => {
  if (!listing.value) return false
  const photos = listing.value.photos
  return photos && Array.isArray(photos) && photos.length > 0 && photos[0] && photos[0].trim() !== ''
})

const isOwnListing = computed(() => {
  return authStore.userId === listing.value?.seller
})

const fetchListing = async () => {
  loading.value = true
  error.value = ''
  imageError.value = false
  try {
    const listingData = await listingsStore.fetchListing(listingId.value)
    if (listingData) {
      if (listingData.photos && Array.isArray(listingData.photos) && listingData.photos.length > 0) {
        const firstPhoto = listingData.photos[0]
        if (firstPhoto && typeof firstPhoto === 'string' && firstPhoto.trim() !== '') {
          currentPhoto.value = firstPhoto
        } else {
          currentPhoto.value = ''
        }
      } else {
        currentPhoto.value = ''
      }
      await fetchSellerInfo(listingData.seller)
      await fetchBids()
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to load listing'
  } finally {
    loading.value = false
  }
}

const fetchSellerInfo = async (sellerId: string) => {
  try {
    const response = await api.callConcept('UserAccount', 'lookupUser', {
      userId: sellerId
    })
    sellerUsername.value = response.data.username
  } catch (err) {
    console.error('Failed to fetch seller info:', err)
  }
}

const fetchBids = async () => {
  try {
    // Fetch bid history with usernames and stats
    const historyResponse = await api.callConcept('Bidding', 'getBidHistory', {
      listingId: listingId.value
    })
    bidHistory.value = historyResponse.data || { bids: [], maxBid: null, totalBids: 0 }
    
    // Also get bids for other components
    const bidsResponse = await api.callConcept('Bidding', 'getBids', {
      listingId: listingId.value
    })
    bids.value = bidsResponse.data || []
    
    // Copy bidder names from history to bids
    for (const bid of bids.value) {
      const historyBid = bidHistory.value.bids.find((b: any) => b.bidId === bid.bidId)
      if (historyBid) {
        bid.bidderName = historyBid.bidderName
      }
    }

    // Get current high (which is now the max bid)
    const highResponse = await api.callConcept('Bidding', 'getCurrentHigh', {
      listingId: listingId.value
    })
    currentHigh.value = highResponse.data
  } catch (err) {
    console.error('Failed to fetch bids:', err)
  }
}

const handleInlineBid = async () => {
  if (!authStore.userId || !inlineBidAmount.value || inlineBidAmount.value < minimumBid.value) {
    return
  }
  
  bidLoading.value = true
  bidError.value = ''
  
  try {
    await api.callConcept('Bidding', 'placeBid', {
      bidder: authStore.userId,
      listingId: listingId.value,
      amount: inlineBidAmount.value
    })
    
    bidSuccess.value = true
    inlineBidAmount.value = null
    await fetchBids()
    await fetchListing()
    
    // Clear success after 3 seconds
    setTimeout(() => {
      bidSuccess.value = false
    }, 3000)
  } catch (err: any) {
    bidError.value = err.message || 'Failed to place bid'
    alert(err.message || 'Failed to place bid')
  } finally {
    bidLoading.value = false
  }
}

const handleAcceptBid = async () => {
  if (!selectedBidId.value) return

  loading.value = true
  try {
    await api.callConcept('ItemListing', 'acceptBid', {
      listingId: listingId.value,
      bidId: selectedBidId.value
    })
    await fetchListing()
    await fetchBids()
    selectedBidId.value = ''
    alert('Bid accepted! Listing marked as Sold.')
  } catch (err: any) {
    error.value = err.message || 'Failed to accept bid'
  } finally {
    loading.value = false
  }
}

const showMarkSoldConfirmation = ref(false)
const showSoldSuccess = ref(false)

const handleMarkSold = () => {
  showMarkSoldConfirmation.value = true
}

const confirmMarkSold = async () => {
  showMarkSoldConfirmation.value = false
  loading.value = true
  try {
    await api.callConcept('ItemListing', 'setStatus', {
      listingId: listingId.value,
      status: 'Sold'
    })
    await fetchListing()
    showSoldSuccess.value = true
    setTimeout(() => {
      showSoldSuccess.value = false
    }, 2000)
  } catch (err: any) {
    error.value = err.message || 'Failed to mark as sold'
  } finally {
    loading.value = false
  }
}

const showWithdrawConfirmation = ref(false)
const showWithdrawSuccess = ref(false)

const handleWithdraw = () => {
  showWithdrawConfirmation.value = true
}

const confirmWithdraw = async () => {
  showWithdrawConfirmation.value = false
  loading.value = true
  try {
    await api.callConcept('ItemListing', 'setStatus', {
      listingId: listingId.value,
      status: 'Withdrawn'
    })
    await fetchListing()
    showWithdrawSuccess.value = true
    setTimeout(() => {
      showWithdrawSuccess.value = false
    }, 2000)
  } catch (err: any) {
    error.value = err.message || 'Failed to withdraw listing'
  } finally {
    loading.value = false
  }
}

const handleStartConversation = async () => {
  if (!authStore.userId) {
    router.push('/')
    return
  }

  try {
    const response = await api.callConcept('MessagingThread', 'startThread', {
      userId: authStore.userId,
      listingId: listingId.value
    })
    router.push(`/messages?threadId=${response.data.threadId}`)
  } catch (err: any) {
    error.value = err.message || 'Failed to start conversation'
  }
}

const formatCondition = (condition: string): string => {
  const labels: Record<string, string> = {
    'new_with_tags': 'New with Tags',
    'pre_owned': 'Pre-owned',
    'washed': 'Washed'
  }
  return labels[condition] || condition
}

const getBidButtonTooltip = (): string => {
  if (!inlineBidAmount.value) {
    return `Enter a bid of at least $${minimumBid.value.toFixed(2)}`
  }
  if (inlineBidAmount.value < minimumBid.value) {
    return `Bid must be at least $${minimumBid.value.toFixed(2)}`
  }
  return 'Place your bid'
}

const formatBidTime = (date: string | Date) => {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  })
}

const formatPublishDate = (date: string | Date | undefined) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

const getPhotoUrl = (photo: string | undefined | null): string => {
  // Check if photo exists and is not empty
  if (!photo || typeof photo !== 'string' || photo.trim() === '') {
    return placeholderSvg
  }
  
  const trimmedPhoto = photo.trim()
  
  // If it's already a data URL, return as is
  if (trimmedPhoto.startsWith('data:')) {
    return trimmedPhoto
  }
  
  // If it's a blob URL, return as is
  if (trimmedPhoto.startsWith('blob:')) {
    return trimmedPhoto
  }
  
  // If it's a valid URL (http/https), return as is
  if (trimmedPhoto.startsWith('http://') || trimmedPhoto.startsWith('https://')) {
    return trimmedPhoto
  }
  
  // If it looks like base64 (long string without special chars), add data URL prefix
  if (trimmedPhoto.length > 50 && !trimmedPhoto.includes('/') && !trimmedPhoto.includes('\\')) {
    // Check if it's base64-like
    const base64Pattern = /^[A-Za-z0-9+/]+=*$/
    if (base64Pattern.test(trimmedPhoto)) {
      // Try to detect image type from common base64 patterns
      let mimeType = 'image/png'
      if (trimmedPhoto.charAt(0) === '/') {
        mimeType = 'image/jpeg'
      } else if (trimmedPhoto.charAt(0) === 'i') {
        mimeType = 'image/png'
      } else if (trimmedPhoto.charAt(0) === 'R') {
        mimeType = 'image/gif'
      } else if (trimmedPhoto.charAt(0) === 'U') {
        mimeType = 'image/webp'
      }
      return `data:${mimeType};base64,${trimmedPhoto}`
    }
  }
  
  // If all else fails, return placeholder
  return placeholderSvg
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  // Only handle if not already placeholder
  if (!img.src.includes('data:image/svg+xml')) {
    imageError.value = true
    // Replace with placeholder
    img.src = placeholderSvg
  }
}

onMounted(() => {
  fetchListing()
})

// Reset image error when listing changes
watch(() => listing.value?.listingId, () => {
  imageError.value = false
  if (listing.value && listing.value.photos && Array.isArray(listing.value.photos) && listing.value.photos.length > 0) {
    const firstPhoto = listing.value.photos[0]
    if (firstPhoto && typeof firstPhoto === 'string' && firstPhoto.trim() !== '') {
      currentPhoto.value = firstPhoto
    }
  }
})
</script>

<style scoped>
.listing-detail {
  max-width: 1200px;
  margin: 0 auto;
}

.loading {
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
  border-top-color: var(--primary-color, #4F46E5);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  padding: 3rem;
  color: var(--danger-color);
}

.btn-retry {
  padding: 0.75rem 1.5rem;
  background-color: var(--primary-color, #4F46E5);
  color: white;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  cursor: pointer;
  font-weight: 600;
  font-family: inherit;
}

.detail-content {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 3rem;
  align-items: start;
}

/* Photos Section */
.photos-section {
  display: flex;
  flex-direction: row;
  gap: 1rem;
}

.main-photo {
  flex: 1;
  aspect-ratio: 4 / 5;
  max-height: 555px;
  border-radius: var(--radius-2xl, 1.5rem);
  overflow: hidden;
  background-color: var(--gray-100);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
}

.photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--gray-100) 0%, var(--gray-200) 100%);
  color: var(--gray-400);
  gap: 0.5rem;
}

.placeholder-icon {
  font-size: 3rem;
}

.photo-thumbnails {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex-shrink: 0;
}

.thumbnail-wrapper {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-lg, 1rem);
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.thumbnail-wrapper:hover {
  border-color: var(--gray-300);
}

.thumbnail-wrapper.active {
  border-color: var(--primary-color, #4F46E5);
}

.thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Info Section */
.info-section {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  margin: 0;
  margin-left: 1.5rem;
  line-height: 1.2;
  font-family: 'Helvetica', 'Arial', sans-serif;
}

.status-seller-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: 1.5rem;
}

.status-badge {
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-active {
  background-color: var(--accent-color, #10B981);
  color: white;
}

.status-sold {
  background-color: var(--gray-500);
  color: white;
}

.status-withdrawn {
  background-color: var(--secondary-color, #F59E0B);
  color: white;
}

.seller-text {
  font-size: 0.9375rem;
  color: var(--gray-600);
  font-family: 'Helvetica', 'Arial', sans-serif;
}

.seller-link {
  color: var(--primary-color, #4F46E5);
  text-decoration: none;
  font-weight: 600;
}

.seller-link:hover {
  text-decoration: underline;
}

.publish-date {
  font-size: 0.8125rem;
  color: var(--gray-500);
  font-family: 'Helvetica', 'Arial', sans-serif;
}

.btn-chat-small {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  background: var(--primary-color, #4F46E5);
  border: none;
  border-radius: var(--radius-full, 9999px);
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: inherit;
  color: white;
  transition: all 0.2s;
  margin-left: 0.75rem;
}

.btn-chat-small:hover {
  background: var(--primary-hover, #4338CA);
  transform: scale(1.02);
}

.chat-icon {
  font-size: 0.875rem;
}

.chat-text {
  letter-spacing: 0.25px;
}

/* Description Section */
.description-section {
  margin-top: 0.5rem;
  margin-left: 1.5rem;
}

.section-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gray-500);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 0.5rem 0;
  font-family: 'Helvetica', 'Arial', sans-serif;
}

.description-text {
  font-size: 0.9375rem;
  color: var(--gray-700);
  line-height: 1.6;
  margin: 0;
  font-family: 'Helvetica', 'Arial', sans-serif;
}

/* Tags + Condition Row */
.tags-condition-row {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-left: 1.5rem;
}

.tags-group,
.condition-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.divider-vertical {
  width: 1px;
  height: 2rem;
  background-color: var(--gray-200);
  align-self: center;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  background-color: var(--gray-200);
  color: var(--gray-700);
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.condition-badge {
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.75rem;
  font-weight: 600;
}

.condition-new_with_tags {
  background-color: #C1EBC0;
  color: #1a5c1a;
}

.condition-pre_owned {
  background-color: #FAFABE;
  color: #6b6b1a;
}

.condition-washed {
  background-color: #BFDBFE;
  color: #1e40af;
}

/* Bid Card */
.bid-card {
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 1.5rem;
  margin-top: 0.5rem;
}

.bid-card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gray-900);
  margin: 0 0 1rem 0;
  font-family: 'Helvetica', 'Arial', sans-serif;
}

.price-boxes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.price-box {
  background-color: var(--gray-100);
  border-radius: var(--radius-lg, 1rem);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.price-label {
  font-size: 0.6875rem;
  color: var(--gray-500);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.price-value {
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gray-900);
  font-family: 'Helvetica', 'Arial', sans-serif;
}

/* Bid Actions Row (inline like screenshot) */
.bid-actions-row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}

.bid-btn-wrapper {
  position: relative;
  display: inline-block;
}

.bid-btn-wrapper.show-tooltip::after {
  content: attr(data-tooltip);
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: var(--gray-800, #1f2937);
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.1s, visibility 0.1s;
  z-index: 100;
  pointer-events: none;
}

.bid-btn-wrapper.show-tooltip::before {
  content: '';
  position: absolute;
  top: calc(100% + 2px);
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-bottom-color: var(--gray-800, #1f2937);
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.1s, visibility 0.1s;
  z-index: 100;
}

.bid-btn-wrapper.show-tooltip:hover::after,
.bid-btn-wrapper.show-tooltip:hover::before {
  opacity: 1;
  visibility: visible;
}

.bid-input-wrapper {
  position: relative;
  flex: 1;
  min-width: 140px;
}

.dollar-sign {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gray-500);
  font-weight: 500;
}

.bid-input {
  width: 100%;
  padding: 0.625rem 1rem 0.625rem 1.75rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.9375rem;
  font-family: inherit;
  background: var(--gray-100);
  color: var(--gray-700);
}

.bid-input:focus {
  outline: none;
  border-color: var(--primary-color, #4F46E5);
  background: white;
}

.bid-input::placeholder {
  color: var(--gray-400);
}

.btn-place-bid {
  padding: 0.625rem 1.25rem;
  background-color: var(--primary-color, #4F46E5);
  color: white;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-place-bid:hover:not(:disabled) {
  background-color: var(--primary-hover, #4338CA);
}

.btn-place-bid:disabled {
  background-color: var(--gray-400);
  cursor: not-allowed;
}

.btn-bid-history {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  background: var(--gray-100);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-bid-history:hover {
  background: var(--gray-200);
}

/* Owner Actions */
.owner-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.accept-bid-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.accept-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
}

.select-bid {
  padding: 0.625rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.9375rem;
  font-family: inherit;
  cursor: pointer;
}

.owner-buttons {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-mark-sold,
.btn-withdraw {
  padding: 0.625rem 1rem;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.btn-mark-sold {
  background-color: var(--accent-color, #10B981);
  color: white;
}

.btn-mark-sold:hover:not(:disabled) {
  background-color: #059669;
}

.btn-withdraw {
  background-color: var(--secondary-color, #F59E0B);
  color: white;
}

.btn-withdraw:hover:not(:disabled) {
  background-color: #D97706;
}

/* Conversation Button */
.btn-conversation {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.875rem;
  border: 2px solid rgba(79, 70, 229, 0.2);
  border-radius: var(--radius-md, 0.75rem);
  background: transparent;
  color: var(--primary-color, #4F46E5);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.btn-conversation:hover {
  background: rgba(79, 70, 229, 0.1);
  border-color: rgba(79, 70, 229, 0.3);
}

/* Bid Log Modal */
.bid-log-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.bid-log-modal {
  background: white;
  border-radius: var(--radius-xl, 1.25rem);
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sm);
  animation: slideIn 0.2s ease-out;
  overflow: hidden;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--gray-200);
}

.modal-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gray-800);
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--gray-500);
  cursor: pointer;
  line-height: 1;
  padding: 0;
  transition: color 0.2s;
}

.close-btn:hover {
  color: var(--gray-800);
}

.modal-stats {
  display: flex;
  gap: 2rem;
  padding: 1rem 1.5rem;
  background: var(--gray-50);
  border-bottom: 1px solid var(--gray-100);
}

.modal-stats .stat {
  font-size: 0.875rem;
  color: var(--gray-600);
}

.modal-stats .stat strong {
  color: var(--gray-900);
}

.modal-body {
  padding: 0;
  overflow-y: auto;
  flex: 1;
}

.bid-list {
  display: flex;
  flex-direction: column;
}

.bid-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--gray-100);
}

.bid-item:last-child {
  border-bottom: none;
}

.bid-item:first-child {
  background: #FEFCE8;
}

.bid-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.bidder-name {
  font-weight: 600;
  color: var(--gray-900);
}

.bid-time {
  font-size: 0.75rem;
  color: var(--gray-500);
}

/* Modal Styles */
.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  backdrop-filter: blur(4px);
  animation: fadeIn 0.2s ease-out;
}

.confirm-modal {
  background: white;
  border-radius: var(--radius-xl, 1.25rem);
  width: 90%;
  max-width: 400px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  box-shadow: var(--shadow-xl, 0 20px 25px -5px rgb(0 0 0 / 0.1));
  animation: scaleIn 0.2s ease-out;
  text-align: center;
}

.success-modal {
  background: white;
  border-radius: var(--radius-xl, 1.25rem);
  width: 90%;
  max-width: 320px;
  padding: 3rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  box-shadow: var(--shadow-xl);
  animation: scaleIn 0.2s ease-out;
  text-align: center;
}

.success-icon {
  font-size: 4rem;
  margin-bottom: 0.5rem;
  animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.modal-text {
  color: var(--gray-600);
  line-height: 1.6;
  margin: 0;
  font-size: 1.1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 0.5rem;
  width: 100%;
}

.btn-cancel {
  flex: 1;
  padding: 0.875rem;
  border: 1px solid var(--gray-300);
  background: white;
  color: var(--gray-700);
  border-radius: var(--radius-lg, 0.75rem);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-cancel:hover {
  background: var(--gray-50);
  border-color: var(--gray-400);
}

.btn-confirm-delete {
  flex: 1;
  padding: 0.875rem;
  background: var(--danger-color, #EF4444);
  color: white;
  border: none;
  border-radius: var(--radius-lg, 0.75rem);
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.3);
  transition: all 0.2s;
  font-family: inherit;
}

.btn-confirm-delete:hover {
  background: #DC2626;
  transform: translateY(-2px);
  box-shadow: 0 6px 8px -1px rgba(239, 68, 68, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes bounceIn {
  0% { transform: scale(0); opacity: 0; }
  60% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(1); }
}

.bid-item .bid-amount {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gray-900);
}

.no-bids {
  padding: 3rem;
  text-align: center;
  color: var(--gray-500);
}

@media (max-width: 968px) {
  .detail-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .main-photo {
    aspect-ratio: 1;
  }
  
  .tags-condition-row {
    flex-wrap: wrap;
  }
}
</style>

