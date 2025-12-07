<template>
  <div class="signup-container">
    <div class="signup-card">
      <div class="logo">SwapIt</div>
      <p class="subtitle">Sign up with your school email</p>

      <!-- SSO Login Section -->
      <div class="sso-section">
        <SchoolSelector @school-selected="handleSchoolSelected" />
        
        <div v-if="selectedSchool" class="email-input-section">
          <form @submit.prevent="handleSSOLogin" class="signup-form">
            <div class="form-group">
              <label for="sso-email">{{ selectedSchool }} Email</label>
              <input
                id="sso-email"
                v-model="email"
                type="email"
                :placeholder="`student@${schoolDomain}`"
                required
                :disabled="loading"
                class="form-input"
              />
              <span v-if="emailError" class="field-error">{{ emailError }}</span>
            </div>

            <button type="submit" :disabled="loading || !email" class="btn-primary">
              <span v-if="loading" class="spinner-small"></span>
              {{ loading ? 'Signing in...' : `Continue with ${selectedSchool}` }}
            </button>
          </form>
        </div>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <p class="login-link">
        Already have an account? 
        <router-link to="/" class="link">Login here</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import SchoolSelector from '@/components/SchoolSelector.vue'

const router = useRouter()

// SSO Login State
const selectedSchool = ref('')
const schoolDomain = ref('')
const email = ref('')
const ssoToken = ref('')

// Shared State
const loading = ref(false)
const error = ref('')
const emailError = ref('')

const validateEmail = (emailValue: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(emailValue)) {
    emailError.value = 'Please enter a valid email address'
    return false
  }
  emailError.value = ''
  return true
}

const handleSchoolSelected = (schoolInfo: { school: string; domain: string }) => {
  selectedSchool.value = schoolInfo.school
  schoolDomain.value = schoolInfo.domain
  email.value = ''
  error.value = ''
  ssoToken.value = ''
}

const handleSSOLogin = async () => {
  error.value = ''
  ssoToken.value = ''

  if (!validateEmail(email.value)) {
    return
  }

  loading.value = true

  try {
    const response = await api.callConcept('UserAccount', 'requestSSOLogin', {
      school: selectedSchool.value,
      email: email.value
    })

    sessionStorage.setItem('ssoToken', response.data.ssoToken)
    sessionStorage.setItem('school', selectedSchool.value)
    sessionStorage.setItem('pendingEmail', email.value)
    
    router.push('/verify?ssoToken=' + response.data.ssoToken)
  } catch (err: any) {
    error.value = err.message || 'Failed to authenticate with school'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.signup-container {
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

.signup-card {
  background: var(--white, #fff);
  border-radius: var(--radius-xl, 1.25rem);
  padding: 2.5rem;
  max-width: 460px;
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

.sso-section {
  margin-bottom: 1.5rem;
}

.email-input-section {
  margin-top: 1.5rem;
}

.signup-form {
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

.field-error {
  color: #DC2626;
  font-size: 0.8125rem;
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

.login-link {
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
