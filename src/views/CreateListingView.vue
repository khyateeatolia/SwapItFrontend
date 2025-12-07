<template>
  <div class="create-listing-view">
    <div class="create-card">
      <h1 class="page-title">Create New Listing</h1>

      <form @submit.prevent="handleSubmit" class="create-form">
        <!-- Title -->
        <div class="form-group">
          <label for="title">Title *</label>
          <input
            id="title"
            v-model="form.title"
            type="text"
            placeholder="e.g., Vintage Denim Jacket"
            required
            :disabled="loading"
            class="form-input"
          />
        </div>

        <!-- Description with word counter -->
        <div class="form-group">
          <label for="description">
            Description * 
            <span :class="['word-counter', { 'over-limit': wordCount > 100 }]">
              {{ wordCount }}/100 words
            </span>
          </label>
          <textarea
            id="description"
            v-model="form.description"
            placeholder="Describe your item..."
            rows="5"
            required
            :disabled="loading"
            class="form-textarea"
            :class="{ 'over-limit-input': wordCount > 100 }"
          />
          <span v-if="wordCount > 100" class="error">Description must be 100 words or less</span>
        </div>

        <!-- Condition Selector -->
        <div class="form-group">
          <label>Condition *</label>
          <div class="condition-grid">
            <label
              v-for="cond in conditionOptions"
              :key="cond.value"
              :class="['condition-option', { active: form.condition === cond.value }]"
            >
              <input
                type="radio"
                :value="cond.value"
                v-model="form.condition"
                :disabled="loading"
              />
              <span class="condition-label">{{ cond.label }}</span>
              <span class="condition-desc">{{ cond.description }}</span>
            </label>
          </div>
        </div>

        <!-- Photos with limit indicator -->
        <div class="form-group">
          <label>
            Photos * 
            <span :class="['photo-counter', { 'over-limit': form.photos.length > 10 }]">
              {{ form.photos.length }}/10 photos
            </span>
          </label>
          <div class="photo-upload">
            <input
              type="file"
              multiple
              accept="image/*"
              @change="handlePhotoChange"
              :disabled="loading || form.photos.length >= 10"
              class="file-input"
              id="photo-input"
            />
            <label for="photo-input" class="btn-upload" :class="{ disabled: form.photos.length >= 10 }">
              {{ form.photos.length >= 10 ? 'Max Photos Reached' : 'Choose Photos' }}
            </label>
          </div>
          <div v-if="photoPreviews.length > 0" class="photo-preview-grid">
            <div
              v-for="(preview, index) in photoPreviews"
              :key="index"
              class="photo-preview"
            >
              <img :src="preview" :alt="`Preview ${index + 1}`" />
              <button
                type="button"
                @click="removePhoto(index)"
                class="remove-photo"
              >
                ×
              </button>
            </div>
          </div>
          <span v-if="photoError" class="error">{{ photoError }}</span>
        </div>

        <!-- Category -->
        <div class="form-group">
          <label for="category">Category *</label>
          <select
            id="category"
            v-model="form.category"
            :disabled="loading"
            class="form-input"
          >
            <option value="" disabled>Select a category</option>
            <option 
              v-for="cat in availableCategories" 
              :key="cat.value" 
              :value="cat.value"
            >
              {{ cat.label }}
            </option>
          </select>
          <span v-if="categoryError" class="error">{{ categoryError }}</span>
        </div>

        <!-- Min Ask (Optional) -->
        <div class="form-group">
          <label for="minAsk">Minimum Asking Price (Optional)</label>
          <input
            id="minAsk"
            v-model.number="form.minAsk"
            type="number"
            min="0"
            step="0.01"
            placeholder="e.g., 25.00"
            :disabled="loading"
            class="form-input"
          />
          <p class="hint">Leave empty to allow any bid amount</p>
        </div>

        <!-- Submit Button -->
        <div class="form-actions">
          <button
            type="submit"
            :disabled="loading || !isFormValid"
            class="btn-submit"
          >
            {{ loading ? 'Creating...' : 'Create Listing' }}
          </button>
          <router-link to="/feed" class="btn-cancel">Cancel</router-link>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <!-- Success Message -->
        <div v-if="success" class="success-message">
           Listing created successfully!
          <router-link :to="`/listing/${createdListingId}`" class="link">
            View Listing
          </router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  title: '',
  description: '',
  photos: [] as File[],
  category: '' as string,
  minAsk: null as number | null,
  condition: 'pre_owned' as 'new_with_tags' | 'pre_owned' | 'washed'
})

const photoPreviews = ref<string[]>([])
const loading = ref(false)
const error = ref('')
const photoError = ref('')
const categoryError = ref('')
const success = ref(false)
const createdListingId = ref('')

const conditionOptions = [
  { value: 'new_with_tags', label: 'New with Tags', description: 'Brand new, never worn, original tags attached' },
  { value: 'pre_owned', label: 'Pre-owned', description: 'Gently used, good condition' },
  { value: 'washed', label: 'Washed', description: 'Recently washed and ready to wear' }
]

const availableCategories = [
  { value: 'tops', label: 'Tops' },
  { value: 'bottoms', label: 'Bottoms' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'dresses', label: 'Dresses' },
  { value: 'activewear', label: 'Activewear' },
  { value: 'formalwear', label: 'Formalwear' },
  { value: 'ethnicwear', label: 'Ethnicwear' },
  { value: 'occasionwear', label: 'Occasionwear' },
  { value: 'footwear', label: 'Footwear' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'others', label: 'Others' }
]

const wordCount = computed(() => {
  const text = form.value.description.trim()
  if (!text) return 0
  return text.split(/\s+/).length
})

const isFormValid = computed(() => {
  return (
    form.value.title.trim() !== '' &&
    form.value.description.trim() !== '' &&
    wordCount.value <= 100 &&
    form.value.photos.length > 0 &&
    form.value.photos.length <= 10 &&
    form.value.category !== ''
  )
})

const handlePhotoChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    const files = Array.from(target.files)
    const remainingSlots = 10 - form.value.photos.length
    const filesToAdd = files.slice(0, remainingSlots)
    
    form.value.photos.push(...filesToAdd)
    
    // Create previews
    filesToAdd.forEach(file => {
      photoPreviews.value.push(URL.createObjectURL(file))
    })
    
    photoError.value = ''
  }
}

const removePhoto = (index: number) => {
  form.value.photos.splice(index, 1)
  photoPreviews.value.splice(index, 1)
}

const validateForm = (): boolean => {
  photoError.value = ''
  categoryError.value = ''

  if (form.value.photos.length === 0) {
    photoError.value = 'At least one photo is required'
    return false
  }

  if (form.value.photos.length > 10) {
    photoError.value = 'Maximum 10 photos allowed'
    return false
  }

  if (wordCount.value > 100) {
    error.value = 'Description must be 100 words or less'
    return false
  }

  if (!form.value.category) {
    categoryError.value = 'Please select a category'
    return false
  }

  return true
}

const handleSubmit = async () => {
  if (!authStore.userId) {
    router.push('/')
    return
  }

  if (!validateForm()) {
    return
  }

  loading.value = true
  error.value = ''
  success.value = false

  try {
    // Convert photos to base64 data URLs for storage
    const photoUrls: string[] = []
    for (const file of form.value.photos) {
      try {
        const base64 = await fileToBase64(file)
        photoUrls.push(base64)
      } catch (err) {
        console.error('Failed to convert photo to base64:', err)
        // Fallback to blob URL if base64 fails
        photoUrls.push(URL.createObjectURL(file))
      }
    }

    const response = await api.callConcept('ItemListing', 'createListing', {
      seller: authStore.userId,
      title: form.value.title.trim(),
      description: form.value.description.trim(),
      photos: photoUrls,
      tags: [form.value.category],
      condition: form.value.condition,
      minAsk: form.value.minAsk && form.value.minAsk > 0 ? form.value.minAsk : null
    })

    createdListingId.value = response.data.listingId

    // Redirect immediately to the new listing
    router.push(`/listing/${createdListingId.value}`)
  } catch (err: any) {
    error.value = err.message || 'Failed to create listing'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.create-listing-view {
  max-width: 800px;
  margin: 0 auto;
}

.create-card {
  background: var(--white, #fff);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 2.5rem;
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05));
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--gray-800);
  margin-bottom: 2rem;
  text-align: center;
}

.create-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: var(--gray-700);
  font-size: 0.9375rem;
}

.form-input,
.form-textarea {
  padding: 0.875rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--primary-color, #4F46E5);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-input:disabled,
.form-textarea:disabled {
  background-color: var(--gray-100);
  cursor: not-allowed;
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
}

.hint {
  font-size: 0.8125rem;
  color: var(--gray-500);
  margin: 0;
}

.photo-upload {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.file-input {
  display: none;
}

.btn-upload {
  padding: 0.75rem 1.5rem;
  background-color: var(--gray-100);
  color: var(--gray-700);
  border: 1px dashed var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-block;
  font-family: inherit;
}

.btn-upload:hover {
  background-color: var(--gray-200);
  border-color: var(--primary-color, #4F46E5);
}

.btn-upload.disabled {
  background-color: var(--gray-100);
  color: var(--gray-400);
  cursor: not-allowed;
}

/* Word counter styles */
.word-counter,
.photo-counter {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--gray-500);
  margin-left: 0.5rem;
}

.word-counter.over-limit,
.photo-counter.over-limit {
  color: var(--danger-color);
  font-weight: 600;
}

.over-limit-input {
  border-color: var(--danger-color) !important;
}

/* Condition selector styles */
.condition-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
}

.condition-option {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  cursor: pointer;
  transition: all 0.2s;
}

.condition-option:hover {
  border-color: var(--primary-color, #4F46E5);
}

.condition-option.active {
  background-color: #EEF2FF;
  border-color: var(--primary-color, #4F46E5);
}

.condition-option input {
  display: none;
}

.condition-label {
  font-weight: 600;
  color: var(--gray-800);
  font-size: 0.9375rem;
}

.condition-desc {
  font-size: 0.8125rem;
  color: var(--gray-500);
}

.photo-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.75rem;
  margin-top: 1rem;
}

.photo-preview {
  position: relative;
  aspect-ratio: 1;
  border-radius: var(--radius-md, 0.75rem);
  overflow: hidden;
  background-color: var(--gray-200);
}

.photo-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-photo {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 24px;
  height: 24px;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.remove-photo:hover {
  background-color: rgba(220, 38, 38, 0.9);
}

.tags-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-full, 9999px);
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.tag-checkbox:hover {
  border-color: var(--primary-color, #4F46E5);
}

.tag-checkbox.active {
  background-color: var(--primary-color, #4F46E5);
  border-color: var(--primary-color, #4F46E5);
  color: white;
}

.tag-checkbox.active span {
  color: white;
}

.tag-checkbox input {
  display: none;
}

.tag-checkbox span {
  font-weight: 500;
  color: var(--gray-700);
}

.error {
  color: var(--danger-color);
  font-size: 0.8125rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1rem;
}

.btn-submit {
  padding: 0.875rem 2rem;
  background-color: var(--primary-color, #4F46E5);
  color: white;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.btn-submit:hover:not(:disabled) {
  background-color: var(--primary-hover, #4338CA);
  transform: translateY(-1px);
}

.btn-submit:disabled {
  background-color: var(--gray-400);
  cursor: not-allowed;
}

.btn-cancel {
  padding: 0.875rem 2rem;
  background-color: var(--gray-100);
  color: var(--gray-700);
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-block;
  text-align: center;
  font-family: inherit;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background-color: var(--gray-200);
}

.error-message {
  background-color: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md, 0.75rem);
  padding: 1rem;
  color: #DC2626;
  text-align: center;
}

.success-message {
  background-color: #ECFDF5;
  border: 1px solid #A7F3D0;
  border-radius: var(--radius-md, 0.75rem);
  padding: 1rem;
  color: #059669;
  text-align: center;
}

.success-message .link {
  color: var(--primary-color, #4F46E5);
  text-decoration: none;
  font-weight: 600;
  margin-left: 0.5rem;
}

.success-message .link:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .create-card {
    padding: 1.5rem;
    border-radius: var(--radius-lg, 1rem);
  }

  .form-actions {
    flex-direction: column;
  }

  .btn-submit,
  .btn-cancel {
    width: 100%;
  }
}
</style>

