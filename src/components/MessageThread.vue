<template>
  <div class="message-thread">
    <div v-if="loading" class="loading">Loading thread...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else-if="thread" class="thread-content">
      <!-- Listing Context with Seller Info -->
      <div class="listing-context">
        <div class="context-row">
          <div class="seller-avatar">
            <img v-if="sellerAvatar" :src="sellerAvatar" alt="Seller" />
            <span v-else class="avatar-placeholder">{{ sellerInitial }}</span>
          </div>
          <div class="context-info">
            <h3 class="seller-name">{{ sellerName }}</h3>
            <h2 class="listing-name">{{ listingTitle }}</h2>
          </div>
          <router-link :to="`/listing/${thread.listingId}`" class="view-listing">
            View Listing →
          </router-link>
        </div>
      </div>

      <!-- Messages -->
      <div class="messages-container" ref="messagesContainer">
        <div
          v-for="(message, index) in thread.messages"
          :key="index"
          :class="['message', { own: message.sender === authStore.userId }]"
        >
          <div class="message-bubble">
            <p class="message-text">{{ message.text }}</p>
            <p class="message-time">{{ formatDate(message.timestamp) }}</p>
          </div>
        </div>
      </div>

      <!-- Message Input -->
      <div class="message-input-section">
        <MessageInput
          :thread-id="threadId"
          @message-sent="handleMessageSent"
        />

        <div v-if="isSeller && !thread.pickupComplete" class="pickup-section">
          <button
            @click="handleMarkComplete"
            :disabled="loading"
            class="btn-complete"
          >
            Mark Pickup Complete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'
import MessageInput from './MessageInput.vue'

interface Props {
  threadId: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  threadUpdated: []
}>()

const authStore = useAuthStore()
const thread = ref<any>(null)
const listingTitle = ref('')
const sellerName = ref('')
const sellerAvatar = ref<string | null>(null)
const sellerInitial = ref('?')
const loading = ref(false)
const error = ref('')
const messagesContainer = ref<HTMLElement | null>(null)

const isSeller = computed(() => {
  if (!thread.value || !authStore.userId) return false
  // This would need to check if the current user is the seller
  // For now, we'll rely on the backend check
  return false
})

const fetchThread = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.callConcept('MessagingThread', 'getThread', {
      threadId: props.threadId
    })
    thread.value = response.data

    // Fetch listing title and seller info
    try {
      const listingResponse = await api.callConcept('ItemListing', 'getListing', {
        listingId: thread.value.listingId
      })
      listingTitle.value = listingResponse.data.title
      
      // Fetch seller info
      const sellerId = listingResponse.data.seller
      if (sellerId) {
        try {
          const sellerResponse = await api.callConcept('UserAccount', 'lookupUser', {
            userId: sellerId
          })
          sellerName.value = sellerResponse.data.username || 'Unknown'
          sellerAvatar.value = sellerResponse.data.avatarUrl || null
          sellerInitial.value = sellerName.value.charAt(0).toUpperCase()
        } catch (err) {
          sellerName.value = 'Unknown'
          sellerAvatar.value = null
          sellerInitial.value = '?'
        }
      }
    } catch (err) {
      listingTitle.value = 'Unknown Listing'
      sellerName.value = 'Unknown'
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to load thread'
  } finally {
    loading.value = false
  }
}

const handleMessageSent = async () => {
  await fetchThread()
  emit('threadUpdated')
  scrollToBottom()
}

const handleMarkComplete = async () => {
  if (!authStore.userId) return
  if (!confirm('Mark pickup as complete?')) return

  loading.value = true
  try {
    await api.callConcept('MessagingThread', 'markPickupComplete', {
      threadId: props.threadId,
      userId: authStore.userId
    })
    await fetchThread()
    emit('threadUpdated')
  } catch (err: any) {
    error.value = err.message || 'Failed to mark pickup as complete'
  } finally {
    loading.value = false
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const formatDate = (date: string | Date) => {
  const d = new Date(date)
  return d.toLocaleString()
}

watch(() => props.threadId, () => {
  fetchThread()
}, { immediate: true })

onMounted(() => {
  scrollToBottom()
})
</script>

<style scoped>
.message-thread {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 500px;
}

.loading,
.error {
  text-align: center;
  padding: 2rem;
  color: var(--gray-500);
}

.error {
  color: var(--danger-color);
}

.thread-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  flex: 1;
}

.listing-context {
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--gray-200);
  margin-bottom: 1rem;
}

.context-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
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

.context-info {
  flex: 1;
}

.seller-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--gray-900);
  margin: 0;
}

.listing-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--gray-600);
  margin: 0.125rem 0 0 0;
}

.view-listing {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.875rem;
  white-space: nowrap;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-height: 300px;
  max-height: 500px;
}

.message {
  display: flex;
  flex-direction: column;
}

.message.own {
  align-items: flex-end;
}

.message-bubble {
  max-width: 70%;
  padding: 1rem;
  border-radius: var(--radius-lg, 1rem);
  background-color: var(--gray-100);
}

.message.own .message-bubble {
  background-color: #EEF2FF;
  border: 1px solid var(--primary-color);
}

.message-text {
  margin: 0 0 0.5rem 0;
  color: var(--gray-900);
  word-wrap: break-word;
}

.message-time {
  font-size: 0.75rem;
  color: var(--gray-500);
  margin: 0.5rem 0 0 0;
}

.message-input-section {
  padding-top: 1rem;
  border-top: 1px solid var(--gray-200);
}

.pickup-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--gray-200);
}

.btn-complete {
  width: 100%;
  padding: 0.75rem;
  background-color: var(--accent-color, #10B981);
  color: white;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.btn-complete:hover:not(:disabled) {
  background-color: #059669;
}

.btn-complete:disabled {
  background-color: var(--gray-400);
  cursor: not-allowed;
}
</style>


