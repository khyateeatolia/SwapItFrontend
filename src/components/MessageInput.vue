<template>
  <div class="message-input">
    <form @submit.prevent="handleSend" class="input-form">
      <input
        v-model="messageText"
        type="text"
        placeholder="Type your message..."
        required
        :disabled="loading"
        class="text-input"
      />
      <button
        type="submit"
        :disabled="loading || !messageText.trim()"
        class="btn-send"
      >
        {{ loading ? '...' : 'Send' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'

interface Props {
  threadId: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  messageSent: []
}>()

const authStore = useAuthStore()
const messageText = ref('')
const loading = ref(false)

const handleSend = async () => {
  if (!authStore.userId) {
    alert('You must be logged in to send messages')
    return
  }

  if (!messageText.value.trim()) {
    return
  }

  loading.value = true

  try {
    await api.callConcept('MessagingThread', 'postMessage', {
      threadId: props.threadId,
      userId: authStore.userId,
      text: messageText.value.trim()
    })

    messageText.value = ''
    emit('messageSent')
  } catch (err: any) {
    alert(err.message || 'Failed to send message')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.message-input {
  width: 100%;
}

.input-form {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
}

.text-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-full, 9999px);
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.2s;
}

.text-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.text-input:disabled {
  background-color: var(--gray-100);
  cursor: not-allowed;
}

.input-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.file-input {
  display: none;
}

.btn-attach {
  padding: 0.5rem 1rem;
  background-color: var(--gray-200);
  color: var(--gray-700);
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.btn-attach:hover {
  background-color: var(--gray-300);
}

.btn-send {
  padding: 0.75rem 1.5rem;
  background-color: var(--primary-color, #4F46E5);
  color: white;
  border: none;
  border-radius: var(--radius-full, 9999px);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-send:hover:not(:disabled) {
  background-color: var(--secondary-color);
}

.btn-send:disabled {
  background-color: var(--gray-400);
  cursor: not-allowed;
}

.attachments-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.attachment-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background-color: var(--gray-100);
  border-radius: var(--radius-md, 0.75rem);
  font-size: 0.875rem;
  color: var(--gray-700);
}

.remove-attachment {
  background: none;
  border: none;
  color: var(--gray-500);
  cursor: pointer;
  font-size: 1.25rem;
  line-height: 1;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-attachment:hover {
  color: var(--danger-color);
}
</style>


