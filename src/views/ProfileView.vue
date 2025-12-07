<template>
  <div class="profile-view">
    <div v-if="loading" class="loading">Loading profile...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else-if="profile" class="profile-content">
      <!-- Profile Header -->
      <div class="profile-header">
        <div class="avatar-section">
          <div class="avatar" :style="avatarStyle">
            <img v-if="profile.avatarUrl" :src="profile.avatarUrl" alt="Avatar" class="avatar-img" />
            <span v-else>{{ profile.username.charAt(0).toUpperCase() }}</span>
          </div>
          <div v-if="isOwnProfile" class="avatar-actions">
            <input
              type="file"
              accept="image/*"
              @change="handleAvatarChange"
              ref="avatarInput"
              class="hidden-input"
            />
            <button @click="triggerAvatarUpload" class="btn-avatar" :disabled="uploadingAvatar">
              {{ uploadingAvatar ? 'Uploading...' : (profile.avatarUrl ? 'Change' : 'Upload') }}
            </button>
            <button 
              v-if="profile.avatarUrl" 
              @click="deleteAvatar" 
              class="btn-avatar btn-delete"
              :disabled="uploadingAvatar"
            >
              Delete
            </button>
          </div>
        </div>
        <div class="profile-info">
          <h1 class="username">{{ profile.username }}</h1>
          <p class="display-name">{{ profile.displayName }}</p>
          <p v-if="profile.email" class="email">{{ profile.email }}</p>
          <p class="date-joined">
            <span class="label">Member since:</span> {{ formatDateJoined(profile.createdAt) }}
          </p>
        </div>
        <div v-if="isOwnProfile" class="profile-actions">
          <router-link to="/create" class="btn-create">
            Create Listing
          </router-link>
        </div>
      </div>

      <!-- Listings Section -->
      <div class="listings-section">
        <h2 class="section-title">Listings</h2>
        <div v-if="profile.listings.length === 0" class="empty-listings">
          <p>This user has no active listings.</p>
        </div>
        <div v-else class="listings-grid">
          <div
            v-for="listing in profile.listings"
            :key="listing.listingId"
            class="listing-item"
            @click="goToListing(listing.listingId)"
          >
            <div class="listing-image">
              <img
                v-if="hasListingPhoto(listing)"
                :src="getPhotoUrl(listing.photos[0])"
                :alt="listing.title"
                class="listing-photo"
                @error="handleImageError"
              />
              <div v-else class="photo-placeholder">
                <span>No Image</span>
              </div>
              <span class="status-badge" :class="`status-${listing.status.toLowerCase()}`">
                {{ listing.status }}
              </span>
            </div>
            <div class="listing-info">
              <h3>{{ listing.title }}</h3>
              <p class="listing-date">{{ formatDate(listing.createdAt) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const profile = ref<any>(null)
const loading = ref(false)
const error = ref('')
const uploadingAvatar = ref(false)
const avatarInput = ref<HTMLInputElement | null>(null)

const userId = computed(() => route.params.userId as string)
const isOwnProfile = computed(() => authStore.userId === userId.value)

const avatarStyle = computed(() => {
  if (profile.value?.avatarUrl) {
    return { background: 'transparent' }
  }
  return {}
})

const fetchProfile = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.callConcept('UserAccount', 'viewProfile', {
      userId: userId.value
    })
    profile.value = response.data
  } catch (err: any) {
    error.value = err.message || 'Failed to load profile'
  } finally {
    loading.value = false
  }
}

const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const handleAvatarChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files || target.files.length === 0) return

  const file = target.files[0]
  if (!file.type.startsWith('image/')) {
    alert('Please select an image file')
    return
  }

  // Check file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    alert('Image must be less than 2MB')
    return
  }

  uploadingAvatar.value = true
  try {
    // Convert to base64
    const reader = new FileReader()
    reader.onload = async (e) => {
      const base64 = e.target?.result as string
      await api.callConcept('UserAccount', 'updateAvatar', {
        userId: userId.value,
        avatarUrl: base64
      })
      profile.value.avatarUrl = base64
      uploadingAvatar.value = false
    }
    reader.readAsDataURL(file)
  } catch (err: any) {
    alert('Failed to upload avatar')
    uploadingAvatar.value = false
  }
}

const deleteAvatar = async () => {
  if (!confirm('Are you sure you want to remove your profile picture?')) return

  uploadingAvatar.value = true
  try {
    await api.callConcept('UserAccount', 'updateAvatar', {
      userId: userId.value,
      avatarUrl: null
    })
    profile.value.avatarUrl = null
  } catch (err: any) {
    alert('Failed to delete avatar')
  } finally {
    uploadingAvatar.value = false
  }
}

const goToListing = (listingId: string) => {
  router.push(`/listing/${listingId}`)
}

const formatDate = (date: string | Date) => {
  const d = new Date(date)
  return d.toLocaleDateString()
}

const formatDateJoined = (date: string | Date) => {
  if (!date) return 'Unknown'
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23E5E7EB" width="200" height="200"/%3E%3Ctext fill="%239CA3AF" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'

const hasListingPhoto = (listing: any): boolean => {
  return listing.photos && Array.isArray(listing.photos) && listing.photos.length > 0 && 
         listing.photos[0] && typeof listing.photos[0] === 'string' && listing.photos[0].trim() !== ''
}

const getPhotoUrl = (photo: string | undefined | null): string => {
  if (!photo || typeof photo !== 'string' || photo.trim() === '') {
    return placeholderSvg
  }
  
  const trimmedPhoto = photo.trim()
  
  if (trimmedPhoto.startsWith('data:')) {
    return trimmedPhoto
  }
  
  if (trimmedPhoto.startsWith('blob:')) {
    return trimmedPhoto
  }
  
  if (trimmedPhoto.startsWith('http://') || trimmedPhoto.startsWith('https://')) {
    return trimmedPhoto
  }
  
  if (trimmedPhoto.length > 50 && !trimmedPhoto.includes('/') && !trimmedPhoto.includes('\\')) {
    const base64Pattern = /^[A-Za-z0-9+/]+=*$/
    if (base64Pattern.test(trimmedPhoto)) {
      let mimeType = 'image/png'
      if (trimmedPhoto.charAt(0) === '/') {
        mimeType = 'image/jpeg'
      } else if (trimmedPhoto.charAt(0) === 'i') {
        mimeType = 'image/png'
      }
      return `data:${mimeType};base64,${trimmedPhoto}`
    }
  }
  
  return placeholderSvg
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  if (!img.src.includes('data:image/svg+xml')) {
    img.src = placeholderSvg
  }
}

onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.profile-view {
  max-width: 1200px;
  margin: 0 auto;
}

.loading,
.error {
  text-align: center;
  padding: 3rem;
  color: var(--gray-500);
}

.error {
  color: var(--danger-color);
}

.profile-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.profile-header {
  background: var(--white, #fff);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 2rem;
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05));
  display: flex;
  gap: 2rem;
  align-items: center;
}

.avatar-section {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-color, #4F46E5), #7C3AED);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: 700;
  overflow: hidden;
  border: 3px solid white;
  box-shadow: var(--shadow-sm);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-actions {
  display: flex;
  gap: 0.5rem;
}

.hidden-input {
  display: none;
}

.btn-avatar {
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-avatar:hover:not(:disabled) {
  background: var(--gray-100);
  border-color: var(--primary-color, #4F46E5);
}

.btn-avatar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-avatar.btn-delete {
  color: #DC2626;
  border-color: #DC2626;
}

.btn-avatar.btn-delete:hover:not(:disabled) {
  background: #FEF2F2;
}

.profile-info {
  flex: 1;
}

.username {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--gray-800);
  margin-bottom: 0.25rem;
}

.display-name {
  font-size: 1rem;
  color: var(--gray-600);
  margin-bottom: 0.25rem;
}

.date-joined {
  font-size: 0.875rem;
  color: var(--gray-500);
  margin-top: 0.5rem;
}

.date-joined .label {
  font-weight: 600;
  color: var(--gray-600);
}

.email {
  font-size: 0.875rem;
  color: var(--gray-500);
}

.profile-actions {
  flex-shrink: 0;
}

.btn-create {
  padding: 0.75rem 1.5rem;
  background-color: var(--primary-color, #4F46E5);
  color: white;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-block;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-create:hover {
  background-color: var(--primary-hover, #4338CA);
  transform: translateY(-1px);
}

.listings-section {
  background: var(--white, #fff);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 2rem;
  box-shadow: var(--shadow-sm);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gray-800);
  margin-bottom: 1.5rem;
}

.empty-listings {
  text-align: center;
  padding: 3rem;
  color: var(--gray-500);
}

.listings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
}

.listing-item {
  background: white;
  border-radius: var(--radius-lg, 1rem);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: var(--shadow-sm);
}

.listing-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.listing-image {
  width: 100%;
  aspect-ratio: 1;
  background-color: var(--gray-100);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.listing-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s;
}

.listing-item:hover .listing-photo {
  transform: scale(1.05);
}

.photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--gray-100) 0%, var(--gray-200) 100%);
  color: var(--gray-400);
  font-size: 0.875rem;
  font-weight: 500;
  position: absolute;
  top: 0;
  left: 0;
}

.status-badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.375rem 0.75rem;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.6875rem;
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

.listing-info {
  padding: 1rem;
}

.listing-info h3 {
  font-size: 1rem;
  font-weight: 600;
  color: var(--gray-800);
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.listing-date {
  font-size: 0.8125rem;
  color: var(--gray-500);
  margin: 0;
}

@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .listings-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 480px) {
  .listings-grid {
    grid-template-columns: 1fr;
  }
}
</style>

