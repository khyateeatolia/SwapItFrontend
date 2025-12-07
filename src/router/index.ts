import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/feed',
      name: 'Feed',
      component: () => import('@/views/FeedView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/listing/:id',
      name: 'ListingDetail',
      component: () => import('@/views/ListingDetailView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/profile/:userId',
      name: 'Profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/messages',
      name: 'Messages',
      component: () => import('@/views/MessagingView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/create',
      name: 'CreateListing',
      component: () => import('@/views/CreateListingView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/signup',
      name: 'SignUp',
      component: () => import('@/views/SignUp.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/verify',
      name: 'VerifyAccount',
      component: () => import('@/views/VerifyAccount.vue'),
      meta: { requiresGuest: true }
    }
  ]
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Verify stored auth if authenticated
  if (authStore.isAuthenticated()) {
    // We strictly rely on local state for speed.
    // The API interceptor will catch invalid tokens (401) and log the user out.
    // verifyStoredAuth is too slow for every route change.
  }
  
  // If route requires auth and user is not authenticated, redirect to login
  if (to.meta.requiresAuth && !authStore.isAuthenticated()) {
    next('/')
    return
  }
  
  // If route requires guest (login/signup) and user is authenticated, redirect to feed
  if (to.meta.requiresGuest && authStore.isAuthenticated()) {
    next('/feed')
    return
  }
  
  next()
})

export default router

