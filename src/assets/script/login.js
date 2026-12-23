import { useRouter } from 'vue-router'
import { ref } from 'vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default {
  setup() {
    const router = useRouter()

    const email = ref('')
    const password = ref('')
    const rememberMe = ref(false)
    const showPassword = ref(false)
    const isLoading = ref(false)
    const errorMessage = ref('')

    async function handleLogin() {
      errorMessage.value = ''

      if (isLoading.value) return

      isLoading.value = true

      try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.value,
            password: password.value,
          }),
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Login failed.')
        }

        const storage = rememberMe.value ? localStorage : sessionStorage

        storage.setItem('homelink_access_token', result.session.access_token)
        storage.setItem('homelink_refresh_token', result.session.refresh_token)

        storage.setItem('homelink_user', JSON.stringify(result.user))

        router.push('/home')
      } catch (error) {
        console.error('Login error:', error)

        errorMessage.value = error.message || 'Unable to connect to the server.'
      } finally {
        isLoading.value = false
      }
    }

    function goToForgotPassword() {
      router.push('/forgot-password')
    }

    function goToRegister() {
      router.push('/register')
    }

    function googleLogin() {
      alert('Google sign-in has not been configured yet.')
    }

    return {
      email,
      password,
      rememberMe,
      showPassword,
      isLoading,
      errorMessage,
      handleLogin,
      goToForgotPassword,
      goToRegister,
      googleLogin,
    }
  },
}
