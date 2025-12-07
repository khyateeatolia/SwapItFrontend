<template>
  <div class="messaging-view">

    <div class="messaging-container">
      <!-- Threads List -->
      <div class="threads-panel">
        <h2 class="panel-title">Conversations</h2>
        <div v-if="threadsLoading" class="loading">Loading threads...</div>
        <div v-else-if="threadsError" class="error">{{ threadsError }}</div>
        <div v-else-if="threads.length === 0" class="empty">
          <p>No conversations yet.</p>
          <p class="hint">Start a conversation from a listing page.</p>
        </div>
        <div v-else class="threads-list">
          <div
            v-for="thread in threads"
            :key="thread.threadId"
            @click="selectThread(thread.threadId)"
            :class="['thread-item', { active: selectedThreadId === thread.threadId }]"
          >
            <div class="thread-row">
              <div class="seller-avatar">
                <img v-if="getSellerAvatar(thread.listingId)" :src="getSellerAvatar(thread.listingId) || undefined" alt="Seller" />
                <span v-else class="avatar-placeholder">{{ getSellerInitial(thread.listingId) }}</span>
              </div>
              <div class="thread-info">
                <div class="thread-header">
                  <h3 class="seller-name">{{ getSellerName(thread.listingId) }}</h3>
                  <span v-if="thread.pickupComplete" class="complete-badge">Complete</span>
                </div>
                <p class="listing-title">{{ getListingTitle(thread.listingId) }}</p>
                <p class="thread-preview">
                  {{ getLastMessage(thread) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Messages Panel -->
      <div class="messages-panel">
        <div v-if="!selectedThreadId" class="select-thread">
          <p>Select a conversation to view messages</p>
        </div>
        <MessageThread
          v-else
          :thread-id="selectedThreadId"
          @thread-updated="refreshThreads"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'
import MessageThread from '@/components/MessageThread.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const threads = ref<any[]>([])
const selectedThreadId = ref<string>('')
const threadsLoading = ref(false)
const threadsError = ref('')
const listingTitles = ref<Record<string, string>>({})
const sellerInfo = ref<Record<string, { name: string; avatar: string | null }>>({})

const selectThread = (threadId: string) => {
  selectedThreadId.value = threadId
  router.replace({ query: { threadId } })
}

const fetchThreads = async () => {
  if (!authStore.userId) {
    threadsError.value = 'You must be logged in to view messages'
    return
  }

  threadsLoading.value = true
  threadsError.value = ''

  try {
    const response = await api.callConcept('MessagingThread', 'getThreadsByUser', {
      userId: authStore.userId
    })
    threads.value = response.data || []

    // Fetch listing titles and seller info
    for (const thread of threads.value) {
      if (!listingTitles.value[thread.listingId]) {
        try {
          const listingResponse = await api.callConcept('ItemListing', 'getListing', {
            listingId: thread.listingId
          })
          listingTitles.value[thread.listingId] = listingResponse.data.title
          
          // Fetch seller info
          const sellerId = listingResponse.data.seller
          if (sellerId && !sellerInfo.value[thread.listingId]) {
            try {
              const sellerResponse = await api.callConcept('UserAccount', 'lookupUser', {
                userId: sellerId
              })
              sellerInfo.value[thread.listingId] = {
                name: sellerResponse.data.username || 'Unknown',
                avatar: sellerResponse.data.avatarUrl || null
              }
            } catch (err) {
              sellerInfo.value[thread.listingId] = { name: 'Unknown', avatar: null }
            }
          }
        } catch (err) {
          listingTitles.value[thread.listingId] = 'Unknown Listing'
          sellerInfo.value[thread.listingId] = { name: 'Unknown', avatar: null }
        }
      }
    }
  } catch (err: any) {
    threadsError.value = err.message || 'Failed to load threads'
  } finally {
    threadsLoading.value = false
  }
}

const refreshThreads = async () => {
  await fetchThreads()
  // Re-select current thread if still exists
  if (selectedThreadId.value) {
    const thread = threads.value.find(t => t.threadId === selectedThreadId.value)
    if (!thread) {
      selectedThreadId.value = ''
      router.replace({ query: {} })
    }
  }
}

const getListingTitle = (listingId: string) => {
  return listingTitles.value[listingId] || 'Loading...'
}

const getSellerName = (listingId: string) => {
  return sellerInfo.value[listingId]?.name || 'Loading...'
}

const getSellerAvatar = (listingId: string) => {
  return sellerInfo.value[listingId]?.avatar || null
}

const getSellerInitial = (listingId: string) => {
  const name = sellerInfo.value[listingId]?.name
  return name ? name.charAt(0).toUpperCase() : '?'
}

const getLastMessage = (thread: any) => {
  if (thread.messages && thread.messages.length > 0) {
    const lastMsg = thread.messages[thread.messages.length - 1]
    return lastMsg.text || '(No text)'
  }
  return 'No messages yet'
}

onMounted(async () => {
  await fetchThreads()
  
  // Check for threadId in URL
  const threadIdParam = route.query.threadId as string
  if (threadIdParam) {
    selectedThreadId.value = threadIdParam
  }
})
</script>

<style scoped>
.messaging-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 2rem;
}

.messaging-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 2rem;
  min-height: 600px;
}

.threads-panel {
  background: white;
  border-radius: var(--radius-xl, 1.25rem);
  padding: 1.5rem;
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05));
  overflow-y: auto;
  max-height: 700px;
}

.panel-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--gray-900);
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--gray-200);
}

.loading,
.error,
.empty {
  text-align: center;
  padding: 2rem;
  color: var(--gray-500);
}

.error {
  color: var(--danger-color);
}

.hint {
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.threads-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.thread-item {
  padding: 0.75rem;
  border-radius: var(--radius-lg, 1rem);
  border: 1px solid var(--gray-200);
  cursor: pointer;
  transition: all 0.2s;
}

.thread-item:hover {
  background-color: var(--gray-50);
  border-color: var(--primary-color);
}

.thread-item.active {
  background-color: #EEF2FF;
  border-color: var(--primary-color);
}

.thread-row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.seller-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: var(--gray-200);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.seller-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--gray-500);
}

.thread-info {
  flex: 1;
  min-width: 0;
}

.thread-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
}

.seller-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gray-900);
  margin: 0;
}

.listing-title {
  font-size: 0.8125rem;
  color: var(--gray-600);
  margin: 0 0 0.25rem 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.complete-badge {
  background-color: var(--accent-color, #10B981);
  color: white;
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
}

.thread-preview {
  font-size: 0.75rem;
  color: var(--gray-500);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.messages-panel {
  background: white;
  border-radius: var(--radius-xl, 1.25rem);
  padding: 1.5rem;
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05));
  display: flex;
  flex-direction: column;
}

.select-thread {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--gray-500);
  font-size: 1.125rem;
}

@media (max-width: 968px) {
  .messaging-container {
    grid-template-columns: 1fr;
  }

  .threads-panel {
    max-height: 300px;
  }
}
</style>


