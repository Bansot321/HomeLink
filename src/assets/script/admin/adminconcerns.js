import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'homelink_admin_concerns_v1'

const sampleConcerns = [
  {
    id: 'CON-2026-001',
    residentName: 'Maria Santos',
    residentEmail: 'maria.santos@email.com',
    subject: 'Streetlight near Block 3 is not working',
    category: 'Maintenance',
    priority: 'High',
    status: 'Pending',
    description:
      'Good day. I would like to report that the streetlight near Block 3 has not been working for several nights. The area becomes very dark, especially when residents return home late. I hope this can be checked and repaired soon.',
    createdAt: '2026-11-28T09:30:00',
    updatedAt: '2026-11-28T09:30:00',
    responses: [],
  },
  {
    id: 'CON-2026-002',
    residentName: 'Juan Dela Cruz',
    residentEmail: 'juan.delacruz@email.com',
    subject: 'Garbage collection schedule concern',
    category: 'Sanitation',
    priority: 'Normal',
    status: 'In Progress',
    description:
      'The garbage collection in our area has been inconsistent this week. Some garbage has remained outside for several days. May we know if there is a change in the collection schedule?',
    createdAt: '2026-11-26T14:15:00',
    updatedAt: '2026-11-27T10:00:00',
    responses: [
      {
        id: 1,
        author: 'HomeLink Admin',
        message:
          'Thank you for reporting this. We have forwarded your concern to the sanitation team for checking.',
        createdAt: '2026-11-27T10:00:00',
      },
    ],
  },
  {
    id: 'CON-2026-003',
    residentName: 'Angela Reyes',
    residentEmail: 'angela.reyes@email.com',
    subject: 'Noise complaint during late hours',
    category: 'Community',
    priority: 'High',
    status: 'Resolved',
    description:
      'There has been loud music coming from a nearby house late at night. It has happened several times after 10 PM and has disturbed our family. I hope the community guidelines can be reminded to everyone.',
    createdAt: '2026-11-22T21:10:00',
    updatedAt: '2026-11-24T15:30:00',
    responses: [
      {
        id: 1,
        author: 'HomeLink Admin',
        message:
          'We have coordinated with the concerned household and reminded them of the community quiet hours. Thank you for bringing this to our attention.',
        createdAt: '2026-11-24T15:30:00',
      },
    ],
  },
  {
    id: 'CON-2026-004',
    residentName: 'Pedro Garcia',
    residentEmail: 'pedro.garcia@email.com',
    subject: 'Request for road repair',
    category: 'Infrastructure',
    priority: 'Urgent',
    status: 'Pending',
    description:
      'There is a damaged portion of the road near the entrance of our street. It has become difficult for motorcycles and vehicles to pass, especially during rainy weather. Please have it inspected.',
    createdAt: '2026-11-29T08:45:00',
    updatedAt: '2026-11-29T08:45:00',
    responses: [],
  },
  {
    id: 'CON-2026-005',
    residentName: 'Sofia Mendoza',
    residentEmail: 'sofia.mendoza@email.com',
    subject: 'Question about association dues',
    category: 'Payments',
    priority: 'Low',
    status: 'Rejected',
    description:
      'I would like to ask if the association dues can be paid in installments. I would appreciate information about the available payment arrangements.',
    createdAt: '2026-11-20T11:20:00',
    updatedAt: '2026-11-21T13:00:00',
    responses: [
      {
        id: 1,
        author: 'HomeLink Admin',
        message:
          'Thank you for your inquiry. Installment arrangements are not currently available under the existing payment policy. Please contact the office if you need further clarification.',
        createdAt: '2026-11-21T13:00:00',
      },
    ],
  },
]

function loadConcerns() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error('Unable to load concerns:', error)
  }

  return sampleConcerns.map((item) => ({
    ...item,
    responses: [...(item.responses || [])],
  }))
}

export function useAdminConcerns() {
  const concerns = ref(loadConcerns())

  const activeFilter = ref('All')
  const searchQuery = ref('')
  const categoryFilter = ref('All Categories')
  const priorityFilter = ref('All Priorities')
  const sortOrder = ref('newest')

  const showDetailsModal = ref(false)
  const selectedConcern = ref(null)
  const responseMessage = ref('')
  const responseError = ref('')
  const successMessage = ref('')

  const statusOptions = ['Pending', 'In Progress', 'Resolved', 'Rejected']

  const categories = [
    'Maintenance',
    'Sanitation',
    'Community',
    'Infrastructure',
    'Payments',
    'Security',
    'Other',
  ]

  const pendingCount = computed(
    () => concerns.value.filter((item) => item.status === 'Pending').length,
  )

  const inProgressCount = computed(
    () => concerns.value.filter((item) => item.status === 'In Progress').length,
  )

  const resolvedCount = computed(
    () => concerns.value.filter((item) => item.status === 'Resolved').length,
  )

  const rejectedCount = computed(
    () => concerns.value.filter((item) => item.status === 'Rejected').length,
  )

  const filteredConcerns = computed(() => {
    let result = [...concerns.value]

    if (activeFilter.value !== 'All') {
      result = result.filter((item) => item.status === activeFilter.value)
    }

    if (categoryFilter.value !== 'All Categories') {
      result = result.filter((item) => item.category === categoryFilter.value)
    }

    if (priorityFilter.value !== 'All Priorities') {
      result = result.filter((item) => item.priority === priorityFilter.value)
    }

    const query = searchQuery.value.trim().toLowerCase()

    if (query) {
      result = result.filter((item) =>
        [
          item.id,
          item.residentName,
          item.residentEmail,
          item.subject,
          item.category,
          item.description,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime()
      const dateB = new Date(b.createdAt).getTime()

      return sortOrder.value === 'oldest' ? dateA - dateB : dateB - dateA
    })

    return result
  })

  function showToast(message) {
    successMessage.value = message

    window.clearTimeout(showToast.timer)
    showToast.timer = window.setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  }

  function closeMessage() {
    successMessage.value = ''
  }

  function selectFilter(filter) {
    activeFilter.value = filter
  }

  function clearFilters() {
    activeFilter.value = 'All'
    searchQuery.value = ''
    categoryFilter.value = 'All Categories'
    priorityFilter.value = 'All Priorities'
    sortOrder.value = 'newest'
  }

  function viewConcern(concern) {
    selectedConcern.value = concern
    responseMessage.value = ''
    responseError.value = ''
    showDetailsModal.value = true
  }

  function closeDetailsModal() {
    showDetailsModal.value = false
    selectedConcern.value = null
    responseMessage.value = ''
    responseError.value = ''
  }

  function updateStatus(concern, newStatus) {
    if (!statusOptions.includes(newStatus)) return

    concern.status = newStatus
    concern.updatedAt = new Date().toISOString()

    showToast(`Concern status updated to ${newStatus}.`)
  }

  function addResponse() {
    if (!selectedConcern.value) return

    const message = responseMessage.value.trim()

    if (!message) {
      responseError.value = 'Please enter a response before submitting.'
      return
    }

    const concern = concerns.value.find((item) => item.id === selectedConcern.value.id)

    if (!concern) return

    const nextId = Math.max(0, ...(concern.responses || []).map((item) => Number(item.id) || 0)) + 1

    concern.responses ||= []
    concern.responses.push({
      id: nextId,
      author: 'HomeLink Admin',
      message,
      createdAt: new Date().toISOString(),
    })

    concern.updatedAt = new Date().toISOString()

    responseMessage.value = ''
    responseError.value = ''
    showToast('Your response has been added.')
  }

  function deleteConcern(concern) {
    const confirmed = window.confirm(
      `Are you sure you want to delete concern ${concern.id}? This action cannot be undone.`,
    )

    if (!confirmed) return

    concerns.value = concerns.value.filter((item) => item.id !== concern.id)

    if (selectedConcern.value?.id === concern.id) {
      closeDetailsModal()
    }

    showToast('Concern deleted successfully.')
  }

  function formatDate(value) {
    if (!value) return '—'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  function formatDateTime(value) {
    if (!value) return '—'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  watch(
    concerns,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch (error) {
        console.error('Unable to save concerns:', error)
        showToast('Unable to save changes in browser storage.')
      }
    },
    { deep: true },
  )

  return {
    concerns,
    activeFilter,
    searchQuery,
    categoryFilter,
    priorityFilter,
    sortOrder,
    statusOptions,
    categories,
    pendingCount,
    inProgressCount,
    resolvedCount,
    rejectedCount,
    filteredConcerns,
    showDetailsModal,
    selectedConcern,
    responseMessage,
    responseError,
    successMessage,
    selectFilter,
    clearFilters,
    viewConcern,
    closeDetailsModal,
    updateStatus,
    addResponse,
    deleteConcern,
    formatDate,
    formatDateTime,
    closeMessage,
  }
}
