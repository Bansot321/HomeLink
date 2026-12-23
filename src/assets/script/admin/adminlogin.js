import { ref } from 'vue'
import { useRouter } from 'vue-router'

export function useAdminLogin() {
  const router = useRouter()

  const email = ref('')
  const password = ref('')
  const showPassword = ref(false)
  const rememberMe = ref(false)
  const errorMessage = ref('')

  function togglePassword() {
    showPassword.value = !showPassword.value
  }

  function login() {
    errorMessage.value = ''

    // Static demonstration only.
    // No credential verification or authentication is performed.

    router.push('/admin/dashboard')
  }

  function goToResidentPortal() {
    router.push('/login')
  }

  return {
    email,
    password,
    showPassword,
    rememberMe,
    errorMessage,
    togglePassword,
    login,
    goToResidentPortal,
  }
}
