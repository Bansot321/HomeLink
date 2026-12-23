import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'homelink_admin_accounts_v1'

const defaultAccounts = [
  {
    id: 1,
    name: 'Juan Dela Cruz',
    email: 'juan.delacruz@homelink.com',
    role: 'Super Administrator',
    department: 'Administration',
    status: 'Active',
    createdAt: '2026-01-10',
    lastLogin: '2026-11-29 09:30 AM',
  },
  {
    id: 2,
    name: 'Maria Santos',
    email: 'maria.santos@homelink.com',
    role: 'Administrator',
    department: 'Resident Management',
    status: 'Active',
    createdAt: '2026-02-15',
    lastLogin: '2026-11-28 02:15 PM',
  },
  {
    id: 3,
    name: 'Pedro Reyes',
    email: 'pedro.reyes@homelink.com',
    role: 'Staff',
    department: 'Facility Management',
    status: 'Active',
    createdAt: '2026-03-05',
    lastLogin: '2026-11-27 10:45 AM',
  },
  {
    id: 4,
    name: 'Ana Garcia',
    email: 'ana.garcia@homelink.com',
    role: 'Administrator',
    department: 'Billing and Payments',
    status: 'Inactive',
    createdAt: '2026-04-20',
    lastLogin: '2026-10-15 08:20 AM',
  },
  {
    id: 5,
    name: 'Miguel Torres',
    email: 'miguel.torres@homelink.com',
    role: 'Staff',
    department: 'Community Relations',
    status: 'Active',
    createdAt: '2026-05-12',
    lastLogin: '2026-11-26 04:00 PM',
  },
]

function loadAccounts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : [...defaultAccounts]
  } catch {
    return [...defaultAccounts]
  }
}

export function useAdminAccounts() {
  const accounts = ref(loadAccounts())

  const searchQuery = ref('')
  const selectedRole = ref('All Roles')
  const selectedStatus = ref('All Statuses')

  const showModal = ref(false)
  const showDeleteModal = ref(false)
  const isEditing = ref(false)
  const selectedAccount = ref(null)
  const accountToDelete = ref(null)

  const successMessage = ref('')
  const errorMessage = ref('')

  const form = ref({
    name: '',
    email: '',
    role: 'Staff',
    department: '',
    status: 'Active',
  })

  watch(
    accounts,
    (value) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    },
    { deep: true },
  )

  const totalAccounts = computed(() => accounts.value.length)

  const activeAccounts = computed(
    () => accounts.value.filter((account) => account.status === 'Active').length,
  )

  const inactiveAccounts = computed(
    () => accounts.value.filter((account) => account.status === 'Inactive').length,
  )

  const administratorCount = computed(
    () => accounts.value.filter((account) => account.role === 'Administrator').length,
  )

  const filteredAccounts = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    return accounts.value.filter((account) => {
      const matchesSearch =
        !query ||
        account.name.toLowerCase().includes(query) ||
        account.email.toLowerCase().includes(query) ||
        account.department.toLowerCase().includes(query)

      const matchesRole = selectedRole.value === 'All Roles' || account.role === selectedRole.value

      const matchesStatus =
        selectedStatus.value === 'All Statuses' || account.status === selectedStatus.value

      return matchesSearch && matchesRole && matchesStatus
    })
  })

  function resetForm() {
    form.value = {
      name: '',
      email: '',
      role: 'Staff',
      department: '',
      status: 'Active',
    }

    errorMessage.value = ''
  }

  function openAddModal() {
    isEditing.value = false
    selectedAccount.value = null
    resetForm()
    showModal.value = true
  }

  function openEditModal(account) {
    isEditing.value = true
    selectedAccount.value = account

    form.value = {
      name: account.name,
      email: account.email,
      role: account.role,
      department: account.department,
      status: account.status,
    }

    errorMessage.value = ''
    showModal.value = true
  }

  function closeModal() {
    showModal.value = false
    selectedAccount.value = null
    resetForm()
  }

  function saveAccount() {
    errorMessage.value = ''

    const name = form.value.name.trim()
    const email = form.value.email.trim().toLowerCase()
    const department = form.value.department.trim()

    if (!name || !email || !department) {
      errorMessage.value = 'Please complete all required fields.'
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email)) {
      errorMessage.value = 'Please enter a valid email address.'
      return
    }

    const duplicate = accounts.value.some(
      (account) =>
        account.email.toLowerCase() === email && account.id !== selectedAccount.value?.id,
    )

    if (duplicate) {
      errorMessage.value = 'An account with this email already exists.'
      return
    }

    if (isEditing.value && selectedAccount.value) {
      const index = accounts.value.findIndex((account) => account.id === selectedAccount.value.id)

      if (index !== -1) {
        accounts.value[index] = {
          ...accounts.value[index],
          name,
          email,
          role: form.value.role,
          department,
          status: form.value.status,
        }
      }

      showToast('Admin account updated successfully.')
    } else {
      accounts.value.unshift({
        id: Date.now(),
        name,
        email,
        role: form.value.role,
        department,
        status: form.value.status,
        createdAt: new Date().toISOString().slice(0, 10),
        lastLogin: 'Never logged in',
      })

      showToast('Admin account added successfully.')
    }

    closeModal()
  }

  function toggleAccountStatus(account) {
    account.status = account.status === 'Active' ? 'Inactive' : 'Active'

    showToast(
      account.status === 'Active'
        ? `${account.name} has been activated.`
        : `${account.name} has been deactivated.`,
    )
  }

  function confirmDelete(account) {
    accountToDelete.value = account
    showDeleteModal.value = true
  }

  function closeDeleteModal() {
    showDeleteModal.value = false
    accountToDelete.value = null
  }

  function deleteAccount() {
    if (!accountToDelete.value) return

    accounts.value = accounts.value.filter((account) => account.id !== accountToDelete.value.id)

    showToast('Admin account deleted successfully.')
    closeDeleteModal()
  }

  let toastTimeout

  function showToast(message) {
    successMessage.value = message

    clearTimeout(toastTimeout)

    toastTimeout = setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  }

  function clearFilters() {
    searchQuery.value = ''
    selectedRole.value = 'All Roles'
    selectedStatus.value = 'All Statuses'
  }

  return {
    accounts,
    searchQuery,
    selectedRole,
    selectedStatus,
    showModal,
    showDeleteModal,
    isEditing,
    selectedAccount,
    accountToDelete,
    form,
    successMessage,
    errorMessage,
    totalAccounts,
    activeAccounts,
    inactiveAccounts,
    administratorCount,
    filteredAccounts,
    openAddModal,
    openEditModal,
    closeModal,
    saveAccount,
    toggleAccountStatus,
    confirmDelete,
    closeDeleteModal,
    deleteAccount,
    clearFilters,
  }
}
