<template>
  <div class="verify-container">
    <div class="verify-card">
      <h1 class="title">Verify Your Account</h1>
      <p class="subtitle">Enter Your Verification Token and Choose A Username</p>

      <form @submit.prevent="handleVerify" class="verify-form">
        <div class="form-group">
          <label for="token">Verification Token</label>
          <input
            id="token"
            v-model="token"
            type="text"
            placeholder="Enter token from email"
            required
            :disabled="loading"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="Choose a username"
            required
            :disabled="loading"
            minlength="3"
            class="form-input"
          />
          <span v-if="usernameError" class="error">{{ usernameError }}</span>
          <p class="hint">Username must be at least 3 characters</p>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Create a password"
            required
            :disabled="loading"
            minlength="8"
            class="form-input"
          />
          <p class="hint">Password must be at least 8 characters</p>
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            required
            :disabled="loading"
            class="form-input"
          />
          <span v-if="passwordError" class="error">{{ passwordError }}</span>
        </div>

        <button type="submit" :disabled="loading || !token || !username || !password || !confirmPassword" class="btn-primary">
          {{ loading ? 'Verifying...' : 'Verify Account' }}
        </button>
      </form>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <p class="signup-link">
        Don't have a token? 
        <router-link to="/signup" class="link">Sign up here</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'

const router = useRouter()
const authStore = useAuthStore()

const token = ref('')
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')
const usernameError = ref('')
const passwordError = ref('')

onMounted(() => {
  // Pre-fill token from URL params if present
  const urlParams = new URLSearchParams(window.location.search)
  const tokenParam = urlParams.get('token') || sessionStorage.getItem('ssoToken')
  if (tokenParam) {
    token.value = tokenParam
  }
})

const validateUsername = (usernameValue: string): boolean => {
  if (usernameValue.length < 3) {
    usernameError.value = 'Username must be at least 3 characters'
    return false
  }
  if (!/^[a-zA-Z0-9_]+$/.test(usernameValue)) {
    usernameError.value = 'Username can only contain letters, numbers, and underscores'
    return false
  }
  usernameError.value = ''
  return true
}

const validatePasswords = (): boolean => {
  passwordError.value = ''
  
  if (password.value.length < 8) {
    passwordError.value = 'Password must be at least 8 characters'
    return false
  }
  
  if (password.value !== confirmPassword.value) {
    passwordError.value = 'Passwords do not match'
    return false
  }
  
  return true
}

const handleVerify = async () => {
  error.value = ''

  if (!validateUsername(username.value)) {
    return
  }
  
  if (!validatePasswords()) {
    return
  }

  loading.value = true

  try {
    // Check if this is SSO verification
    const school = sessionStorage.getItem('school')
    
    if (school) {
      // SSO flow
      const response = await api.callConcept('UserAccount', 'confirmSSOLogin', {
        ssoToken: token.value,
        username: username.value,
        password: password.value
      })
      
      authStore.setAuth(response.data.userId, token.value, username.value, school)
      sessionStorage.removeItem('ssoToken')
      sessionStorage.removeItem('school')
      sessionStorage.removeItem('pendingEmail')
    } else {
      // Traditional verification
      const response = await api.callConcept('UserAccount', 'confirmVerification', {
        token: token.value,
        username: username.value,
        password: password.value
      })
      
      // Fetch profile to get school
      const profileResponse = await api.callConcept('UserAccount', 'viewProfile', {
        userId: response.data.userId
      })
      
      authStore.setAuth(response.data.userId, token.value, username.value, profileResponse.data.school)
    }
    
    // Redirect to feed
    router.push('/feed')
  } catch (err: any) {
    error.value = err.message || 'Failed to verify account'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.verify-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  background-image: url('/images/chalkboard.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.verify-card {
  background: var(--white, #fff);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 2.5rem;
  max-width: 450px;
  width: 100%;
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05));
}

.title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary-color, #4F46E5);
  margin-bottom: 0.5rem;
  text-align: center;
}

.subtitle {
  color: var(--gray-500);
  text-align: center;
  margin-bottom: 2rem;
  font-size: 0.9375rem;
}

.verify-form {
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: var(--gray-700);
  font-size: 0.875rem;
}

.form-input {
  width: 100%;
  padding: 0.875rem 1rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.2s;
  background: var(--white, #fff);
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-color, #4F46E5);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-input:disabled {
  background-color: var(--gray-100);
  cursor: not-allowed;
}

.error {
  display: block;
  color: #DC2626;
  font-size: 0.8125rem;
  margin-top: 0.25rem;
}

.hint {
  font-size: 0.8125rem;
  color: var(--gray-500);
  margin-top: 0.25rem;
}

.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0.875rem;
  background-color: var(--primary-color, #4F46E5);
  color: white;
  border: none;
  border-radius: var(--radius-md, 0.75rem);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  margin-top: 0.5rem;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-hover, #4338CA);
  transform: translateY(-1px);
}

.btn-primary:disabled {
  background-color: var(--gray-400);
  cursor: not-allowed;
}

.error-message {
  background-color: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md, 0.75rem);
  padding: 0.875rem 1rem;
  margin-bottom: 1rem;
  color: #DC2626;
  text-align: center;
  font-size: 0.875rem;
}

.signup-link {
  text-align: center;
  color: var(--gray-600);
  font-size: 0.9375rem;
}

.link {
  color: var(--primary-color, #4F46E5);
  text-decoration: none;
  font-weight: 600;
}

.link:hover {
  text-decoration: underline;
}
</style>
