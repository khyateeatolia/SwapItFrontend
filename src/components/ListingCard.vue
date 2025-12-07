<template>
  <div class="listing-card" @click="goToDetail">
    <div class="photo-container">
      <img
        v-if="hasPhoto && !imageError"
        :src="getPhotoUrl(listing.photos[0])"
        :alt="listing.title"
        class="photo"
        @error="handleImageError"
      />
      <div v-else class="photo-placeholder">
        <span class="placeholder-icon"></span>
        <span>No Image</span>
      </div>
      
      <!-- Condition Badge (more useful than status on feed) -->
      <span 
        v-if="listing.condition" 
        class="condition-badge-overlay" 
        :class="`condition-${listing.condition}`"
      >
        {{ formatCondition(listing.condition) }}
      </span>
    </div>
    
    <div class="card-content">
    <div class="card-content">
      <div class="top-row">
        <div class="price">
          <span v-if="listing.currentHighestBid" class="price-value">
            ${{ listing.currentHighestBid.toFixed(2) }}
          </span>
          <span v-else-if="listing.minAsk" class="price-value">
            ${{ listing.minAsk.toFixed(2) }}
          </span>
          <span v-else class="price-value">$0.00</span>
        </div>
        <span class="separator" v-if="sellerUsername">·</span>
        <span class="seller-name" v-if="sellerUsername">@{{ sellerUsername }}</span>
      </div>
      
      <h3 class="title">{{ listing.title }}</h3>
      
      <div class="meta-info">
        <span class="category" v-if="displayTags.length > 0">{{ displayTags[0] }}</span>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { Listing } from '@/stores/listings'
import api from '@/utils/api'

interface Props {
  listing: Listing
}

const props = defineProps<Props>()
const router = useRouter()
const sellerUsername = ref<string>('')
const imageError = ref(false)

const placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23E5E7EB" width="200" height="200"/%3E%3Ctext fill="%239CA3AF" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'

const hasPhoto = computed(() => {
  const photos = props.listing.photos
  return photos && Array.isArray(photos) && photos.length > 0 && photos[0] && typeof photos[0] === 'string' && photos[0].trim() !== ''
})

const displayTags = computed(() => {
  return props.listing.tags?.slice(0, 2) || []
})

const formatCondition = (condition: string): string => {
  const labels: Record<string, string> = {
    'new_with_tags': 'New',
    'pre_owned': 'Pre-owned',
    'washed': 'Washed'
  }
  return labels[condition] || condition
}

// Tags use consistent styling now (no dynamic colors)

const getPhotoUrl = (photo: string | undefined | null): string => {
  if (!photo || typeof photo !== 'string' || photo.trim() === '') {
    return placeholderSvg
  }
  
  const trimmedPhoto = photo.trim()
  
  if (trimmedPhoto.startsWith('data:')) return trimmedPhoto
  if (trimmedPhoto.startsWith('blob:')) return trimmedPhoto
  
  // Cloudinary URL optimization for thumbnails
  if (trimmedPhoto.includes('cloudinary.com') && trimmedPhoto.includes('/upload/')) {
    // Add transformations for thumbnail: 400x400, auto quality, auto format
    return trimmedPhoto.replace('/upload/', '/upload/c_fill,w_400,h_400,q_auto,f_auto/')
  }
  
  if (trimmedPhoto.startsWith('http://') || trimmedPhoto.startsWith('https://')) return trimmedPhoto
  
  if (trimmedPhoto.length > 50 && !trimmedPhoto.includes('/')) {
    const base64Pattern = /^[A-Za-z0-9+/]+=*$/
    if (base64Pattern.test(trimmedPhoto)) {
      let mimeType = 'image/png'
      if (trimmedPhoto.charAt(0) === '/') mimeType = 'image/jpeg'
      return `data:${mimeType};base64,${trimmedPhoto}`
    }
  }
  
  return placeholderSvg
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  if (!img.src.includes('data:image/svg+xml')) {
    imageError.value = true
    img.src = placeholderSvg
  }
}

const goToDetail = () => {
  router.push(`/listing/${props.listing.listingId}`)
}

onMounted(async () => {
  imageError.value = false
  
  try {
    const response = await api.callConcept('UserAccount', 'lookupUser', {
      userId: props.listing.seller
    })
    sellerUsername.value = response.data.username
  } catch (err) {
    console.error('Failed to fetch seller info:', err)
  }
})
</script>

<style scoped>
.listing-card {
  background: var(--white, #fff);
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.listing-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgb(0 0 0 / 0.1));
}

.listing-card:hover .photo {
  transform: scale(1.05);
}

/* Photo Container */
/* Photo Container - Square 1:1 Ratio */
.photo-container {
  position: relative;
  width: 100%;
  padding-bottom: 100%; /* Force 1:1 aspect ratio */
  height: 0;
  overflow: hidden;
  background-color: var(--gray-100, #F3F4F6);
  border-radius: 4px 4px 0 0;
}

.photo {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.photo-placeholder {
  position: absolute;
  top: 0;
  left: 0;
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
  font-size: 2rem;
  opacity: 0.5;
}

/* Condition Badge Overlay (on image) */
.condition-badge-overlay {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
}

.condition-badge-overlay.condition-new_with_tags {
  background-color: #C1EBC0;
  color: #1a5c1a;
}

.condition-badge-overlay.condition-pre_owned {
  background-color: #FAFABE;
  color: #6b6b1a;
}

.condition-badge-overlay.condition-washed {
  background-color: #BFDBFE;
  color: #1e40af;
}

/* Favorite Button */
.favorite-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(4px);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.favorite-btn:hover {
  background: rgba(0, 0, 0, 0.4);
  transform: scale(1.1);
}

/* Card Content */
.card-content {
  padding: 0.5rem 1rem 0.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.top-row {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

/* Price - at the top, prominent */
.price {
  margin: 0;
}

.price-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0F1111;
  font-family: 'Helvetica', 'Arial', sans-serif;
  letter-spacing: -0.02em;
  line-height: 1;
}

/* Title */
.title {
  font-size: 0.9rem;
  font-weight: 400;
  color: #0F1111;
  margin: 0;
  line-height: 1.3;
  font-family: 'Helvetica', 'Arial', sans-serif;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
}

/* Meta info - @username · Category */
.meta-info {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-family: 'Helvetica', 'Arial', sans-serif;
}

.seller-name {
  font-size: 0.8rem;
  color: #565959;
  font-weight: 400;
  font-family: 'Helvetica', 'Arial', sans-serif;
  margin-top: -4px; /* Move username even further up */
}

.separator {
  font-size: 1.2rem;
  line-height: 0.5;
  color: #949494;
  margin-top: -6px; /* Moved up slightly more */
}

.category {
  font-size: 0.8rem;
  color: #565959;
  font-weight: 400;
}
</style>
