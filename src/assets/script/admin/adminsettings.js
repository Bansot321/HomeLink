import { ref, computed, onMounted } from 'vue'

const STORAGE_KEY = 'homelink_admin_settings_v1'

const defaultSettings = {
  general: {
    subdivisionName: 'HomeLink Subdivision',
    address: 'Cebu City, Philippines',
    contactEmail: 'homelink@example.com',
    contactNumber: '+63 912 345 6789',
    timezone: 'Asia/Manila',
    dateFormat: 'DD/MM/YYYY',
  },

  profile: {
    name: 'Juan Dela Cruz',
    email: 'admin@homelink.com',
    phone: '+63 912 345 6789',
    position: 'Super Administrator',
  },

  notifications: {
    emailReservations: true,
    emailPayments: true,
    emailConcerns: true,
    emailAnnouncements: false,
    inAppReservations: true,
    inAppPayments: true,
    inAppConcerns: true,
    inAppAnnouncements: true,
    securityAlerts: true,
  },

  security: {
    sessionTimeout: '30',
    twoFactorEnabled: false,
  },

  appearance: {
    theme: 'light',
    density: 'comfortable',
  },
}

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaultSettings))
}

export function useAdminSettings() {
  const settings = ref(cloneDefaults())
  const activeSection = ref('General')

  const isSaving = ref(false)
  const successMessage = ref('')
  const errorMessage = ref('')

  const currentPassword = ref('')
  const newPassword = ref('')
  const confirmPassword = ref('')
  const showCurrentPassword = ref(false)
  const showNewPassword = ref(false)
  const showConfirmPassword = ref(false)

  const passwordMessage = ref('')
  const passwordMessageType = ref('success')

  const sections = [
    {
      label: 'General',
      icon: '⚙',
    },
    {
      label: 'Admin Profile',
      icon: '♙',
    },
    {
      label: 'Notifications',
      icon: '♧',
    },
    {
      label: 'Security',
      icon: '♢',
    },
    {
      label: 'Appearance',
      icon: '◐',
    },
  ]

  const sectionDescription = computed(() => {
    return sections.find((section) => section.label === activeSection.value)?.description || ''
  })

  function loadSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)

      if (!saved) {
        settings.value = cloneDefaults()
        return
      }

      const parsed = JSON.parse(saved)
      const defaults = cloneDefaults()

      settings.value = {
        general: { ...defaults.general, ...(parsed.general || {}) },
        profile: { ...defaults.profile, ...(parsed.profile || {}) },
        notifications: {
          ...defaults.notifications,
          ...(parsed.notifications || {}),
        },
        security: { ...defaults.security, ...(parsed.security || {}) },
        appearance: { ...defaults.appearance, ...(parsed.appearance || {}) },
      }
    } catch (error) {
      console.error('Unable to load admin settings:', error)
      settings.value = cloneDefaults()
    }
  }

  function saveSettings() {
    isSaving.value = true
    successMessage.value = ''
    errorMessage.value = ''

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))

      successMessage.value = `${activeSection.value} settings saved successfully.`

      window.setTimeout(() => {
        successMessage.value = ''
      }, 3500)
    } catch (error) {
      console.error('Unable to save admin settings:', error)
      errorMessage.value = 'Unable to save settings. Please try again.'
    } finally {
      isSaving.value = false
    }
  }

  function resetSection() {
    const defaults = cloneDefaults()

    if (activeSection.value === 'General') {
      settings.value.general = { ...defaults.general }
    } else if (activeSection.value === 'Admin Profile') {
      settings.value.profile = { ...defaults.profile }
    } else if (activeSection.value === 'Notifications') {
      settings.value.notifications = { ...defaults.notifications }
    } else if (activeSection.value === 'Security') {
      settings.value.security = { ...defaults.security }
    } else if (activeSection.value === 'Appearance') {
      settings.value.appearance = { ...defaults.appearance }
    }

    successMessage.value = `${activeSection.value} settings restored to defaults.`
    errorMessage.value = ''

    window.setTimeout(() => {
      successMessage.value = ''
    }, 3500)
  }

  function changeSection(section) {
    activeSection.value = section
    successMessage.value = ''
    errorMessage.value = ''
    passwordMessage.value = ''
  }

  function changePassword() {
    passwordMessage.value = ''
    passwordMessageType.value = 'error'

    if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
      passwordMessage.value = 'Please complete all password fields.'
      return
    }

    if (newPassword.value.length < 8) {
      passwordMessage.value = 'Your new password must contain at least 8 characters.'
      return
    }

    if (newPassword.value !== confirmPassword.value) {
      passwordMessage.value = 'The new password and confirmation do not match.'
      return
    }

    if (currentPassword.value === newPassword.value) {
      passwordMessage.value = 'Your new password must be different from your current password.'
      return
    }

    // Frontend demonstration only.
    // A real password change requires server-side authentication.
    passwordMessageType.value = 'success'
    passwordMessage.value =
      'Password form validated. Connect this action to your backend to update the actual password.'

    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  }

  function clearPasswordFields() {
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    passwordMessage.value = ''
  }

  function applyAppearance() {
    const appearance = settings.value.appearance

    document.documentElement.dataset.theme = appearance.theme
    document.documentElement.dataset.density = appearance.density
  }

  function exportSettings() {
    const data = JSON.stringify(settings.value, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'homelink-settings-backup.json'
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)

    successMessage.value = 'Settings backup exported successfully.'

    window.setTimeout(() => {
      successMessage.value = ''
    }, 3500)
  }

  onMounted(() => {
    loadSettings()
    applyAppearance()
  })

  return {
    settings,
    activeSection,
    sections,
    sectionDescription,
    isSaving,
    successMessage,
    errorMessage,

    currentPassword,
    newPassword,
    confirmPassword,
    showCurrentPassword,
    showNewPassword,
    showConfirmPassword,
    passwordMessage,
    passwordMessageType,

    loadSettings,
    saveSettings,
    resetSection,
    changeSection,
    changePassword,
    clearPasswordFields,
    applyAppearance,
    exportSettings,
  }
}
