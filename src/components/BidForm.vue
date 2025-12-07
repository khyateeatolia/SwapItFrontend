<template>
  <div class="bid-form">
    <h3 class="form-title">Place a Bid</h3>

    <div v-if="currentHigh" class="current-high">
      <p>Current Highest Bid: <strong>${{ currentHigh.amount }}</strong></p>
      <p class="hint">Your bid must be higher than ${{ currentHigh.amount }}</p>
    </div>

    <div v-else-if="minAsk" class="min-ask-info">
      <p>Minimum Ask: <strong>${{ minAsk }}</strong></p>
      <p class="hint">Your bid must be at least ${{ minAsk }}</p>
    </div>

    <form @submit.prevent="handlePlaceBid" class="form">
      <div class="form-group">
        <label for="bid-amount">Bid Amount ($)</label>
        <input
          id="bid-amount"
          v-model.number="bidAmount"
          type="number"
          :min="minimumBid"
          step="0.01"
          placeholder="Enter your bid"
          required
          :disabled="loading || isOwnListing"
          class="input"
        />
        <span v-if="bidError" class="error">{{ bidError }}</span>
      </div>

      <button
        type="submit"
        :disabled="loading || isOwnListing || !bidAmount || bidAmount < minimumBid"
        class="btn-bid"
      >
        {{ loading ? 'Placing Bid...' : 'Place Bid' }}
      </button>

      <p v-if="isOwnListing" class="warning">
        You cannot bid on your own listing
      </p>
    </form>

    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-if="success" class="success-message">
       Bid placed successfully!
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'

interface Props {
  listingId: string
  currentHigh?: { amount: number } | null
  minAsk?: number | null
  seller: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  bidPlaced: []
}>()

const authStore = useAuthStore()
const bidAmount = ref<number | null>(null)
const loading = ref(false)
const error = ref('')
const bidError = ref('')
const success = ref(false)

const isOwnListing = computed(() => {
  return authStore.userId === props.seller
})

const minimumBid = computed(() => {
  if (props.currentHigh) {
    return props.currentHigh.amount + 0.01
  }
  return props.minAsk || 0.01
})

watch(bidAmount, (newValue) => {
  bidError.value = ''
  if (newValue && newValue < minimumBid.value) {
    bidError.value = `Bid must be at least $${minimumBid.value.toFixed(2)}`
  }
})

const handlePlaceBid = async () => {
  if (!authStore.userId) {
    error.value = 'You must be logged in to place a bid'
    return
  }

  if (!bidAmount.value || bidAmount.value < minimumBid.value) {
    bidError.value = `Bid must be at least $${minimumBid.value.toFixed(2)}`
    return
  }

  loading.value = true
  error.value = ''
  success.value = false

  try {
    await api.callConcept('Bidding', 'placeBid', {
      bidder: authStore.userId,
      listingId: props.listingId,
      amount: bidAmount.value
    })

    success.value = true
    bidAmount.value = null
    emit('bidPlaced')
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      success.value = false
    }, 3000)
  } catch (err: any) {
    error.value = err.message || 'Failed to place bid'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.bid-form {
  background: white;
  padding: 1.5rem;
  border-radius: 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.form-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--gray-900);
  margin-bottom: 1rem;
}

.current-high,
.min-ask-info {
  background-color: #EEF2FF;
  border: 1px solid var(--primary-color);
  border-radius: 0;
  padding: 1rem;
  margin-bottom: 1rem;
}

.current-high p,
.min-ask-info p {
  margin: 0;
  color: var(--gray-700);
}

.current-high strong,
.min-ask-info strong {
  color: var(--primary-color);
  font-size: 1.125rem;
}

.hint {
  font-size: 0.875rem;
  color: var(--gray-500);
  margin-top: 0.25rem !important;
}

.form {
  margin-top: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--gray-700);
}

.input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--gray-300);
  border-radius: 0;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.input:disabled {
  background-color: var(--gray-100);
  cursor: not-allowed;
}

.error {
  display: block;
  color: var(--danger-color);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.btn-bid {
  width: 100%;
  padding: 0.75rem;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 0;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-bid:hover:not(:disabled) {
  background-color: var(--secondary-color);
}

.btn-bid:disabled {
  background-color: var(--gray-400);
  cursor: not-allowed;
}

.warning {
  margin-top: 0.5rem;
  color: var(--warning-color);
  font-size: 0.875rem;
  text-align: center;
}

.error-message {
  background-color: #FEE2E2;
  border: 1px solid var(--danger-color);
  border-radius: 0;
  padding: 1rem;
  margin-top: 1rem;
  color: #991B1B;
  text-align: center;
}

.success-message {
  background-color: #D1FAE5;
  border: 1px solid var(--success-color);
  border-radius: 0;
  padding: 1rem;
  margin-top: 1rem;
  color: #065F46;
  text-align: center;
}
</style>


