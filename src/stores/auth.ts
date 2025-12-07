import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

const AUTH_STORAGE_KEY = 'campuscloset_auth'

interface AuthData {
  userId: string
  token: string
  username: string
  school?: string
}

export const useAuthStore = defineStore('auth', () => {
  // Initialize from localStorage
  const loadAuthFromStorage = (): AuthData | null => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (err) {
      console.error('Failed to load auth from storage:', err)
    }
    return null
  }

  const saveAuthToStorage = (auth: AuthData | null) => {
    try {
      if (auth) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    } catch (err) {
      console.error('Failed to save auth to storage:', err)
    }
  }

  const storedAuth = loadAuthFromStorage()

  const userId = ref<string | null>(storedAuth?.userId || null)
  const token = ref<string | null>(storedAuth?.token || null)
  const username = ref<string | null>(storedAuth?.username || null)
  const school = ref<string | null>(storedAuth?.school || null)

  // Verify stored auth is still valid
  async function verifyStoredAuth() {
    if (userId.value) {
      try {
        await api.callConcept('UserAccount', 'lookupUser', {
          userId: userId.value
        })
        // Auth is valid
        return true
      } catch (err) {
        // Auth is invalid, clear it
        logout()
        return false
      }
    }
    return false
  }

  function setAuth(userIdValue: string, tokenValue: string, usernameValue: string, schoolValue?: string) {
    userId.value = userIdValue
    token.value = tokenValue
    username.value = usernameValue
    school.value = schoolValue || null
    saveAuthToStorage({ userId: userIdValue, token: tokenValue, username: usernameValue, school: schoolValue })
  }

  function logout() {
    userId.value = null
    token.value = null
    username.value = null
    saveAuthToStorage(null)
  }

  function isAuthenticated() {
    return userId.value !== null
  }

  // Initialize auth on store creation
  if (storedAuth) {
    verifyStoredAuth()
  }

  return {
    userId,
    token,
    username,
    school,
    setAuth,
    logout,
    isAuthenticated,
    verifyStoredAuth
  }
})

