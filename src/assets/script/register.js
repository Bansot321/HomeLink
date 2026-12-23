import { useRouter } from 'vue-router'
import { ref, reactive } from 'vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default {
  setup() {
    const router = useRouter()

    const showHouseModal = ref(false)
    const showSuccess = ref(false)
    const isSubmitting = ref(false)

    const errorMessage = ref('')
    const houseError = ref('')
    const successMessage = ref('')

    const form = reactive({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      agreed: false,
    })

    const house = reactive({
      blockNumber: '',
      lotNumber: '',
    })

    function openHouseForm() {
      errorMessage.value = ''

      if (form.password !== form.confirmPassword) {
        errorMessage.value = 'Passwords do not match.'
        return
      }

      if (form.password.length < 6) {
        errorMessage.value = 'Password must be at least 6 characters.'
        return
      }

      if (!form.agreed) {
        errorMessage.value = 'Please agree to the Terms and Conditions.'
        return
      }

      showHouseModal.value = true
    }

    async function registerAccount() {
      houseError.value = ''

      if (!house.blockNumber.trim() || !house.lotNumber.trim()) {
        houseError.value = 'Please enter your Block and Lot number.'
        return
      }

      if (isSubmitting.value) return

      isSubmitting.value = true

      try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
            password: form.password,
            blockNumber: house.blockNumber,
            lotNumber: house.lotNumber,
          }),
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Registration failed.')
        }

        successMessage.value = result.message

        showHouseModal.value = false
        showSuccess.value = true
      } catch (error) {
        console.error('Registration error:', error)

        houseError.value = error.message || 'Unable to connect to the server.'
      } finally {
        isSubmitting.value = false
      }
    }

    function finishRegistration() {
      showSuccess.value = false
      router.push('/login')
    }

    return {
      showHouseModal,
      showSuccess,
      isSubmitting,
      errorMessage,
      houseError,
      successMessage,
      form,
      house,
      openHouseForm,
      registerAccount,
      finishRegistration,
    }
  },
}
