<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo">SwapIt</div>
      <p class="subtitle">Campus Secondhand Fashion Marketplace</p>

      <!-- Login Form -->
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="login-email">Email</label>
          <input
            id="login-email"
            v-model="loginEmail"
            type="email"
            placeholder="your@email.com"
            required
            :disabled="loading"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="login-password">Password</label>
          <input
            id="login-password"
            v-model="loginPassword"
            type="password"
            placeholder="Enter your password"
            required
            :disabled="loading"
            class="form-input"
          />
        </div>

        <button type="submit" :disabled="loading || !loginEmail || !loginPassword" class="btn-primary">
          <span v-if="loading" class="spinner-small"></span>
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>
      </form>
      
      <p class="signup-prompt">
        Don't have an account? 
        <router-link to="/signup" class="link">Sign up here</router-link>
      </p>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/utils/api'

const router = useRouter()
const authStore = useAuthStore()

const loginEmail = ref('')
const loginPassword = ref('')
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  error.value = ''
  loading.value = true

  try {
    const response = await api.callConcept('UserAccount', 'loginByEmail', {
      email: loginEmail.value,
      password: loginPassword.value
    })

    if (response.success) {
      authStore.setAuth(
        response.data.userId,
        'logged_in',
        response.data.username,
        response.data.school
      )
      router.push('/feed')
    } else {
      error.value = 'Login failed'
    }
  } catch (err: any) {
    error.value = err.message || 'An unexpected error occurred during login.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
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

.login-card {
  background: var(--white, #fff);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 2.5rem;
  max-width: 420px;
  width: 100%;
  box-shadow: var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05));
}

.logo {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color, #4F46E5);
  text-align: center;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--gray-500);
  text-align: center;
  margin-bottom: 2rem;
  font-size: 0.9375rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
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

.form-input::placeholder {
  color: var(--gray-400);
}

.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.875rem;
  background: var(--primary-color, #4F46E5);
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
  background: var(--primary-hover, #4338CA);
  transform: translateY(-1px);
}

.btn-primary:disabled {
  background: var(--gray-400);
  cursor: not-allowed;
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.signup-prompt {
  text-align: center;
  color: var(--gray-600);
  margin-top: 1.5rem;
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

.error-message {
  background-color: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md, 0.75rem);
  padding: 0.875rem 1rem;
  margin-top: 1.25rem;
  color: #DC2626;
  text-align: center;
  font-size: 0.875rem;
}
</style>
