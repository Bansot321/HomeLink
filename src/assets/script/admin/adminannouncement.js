import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'homelink_admin_announcements_v1'

const today = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const makeId = () => `ANN-${Date.now()}-${Math.floor(Math.random() * 1000)}`

const defaultAnnouncements = () => [
  {
    id: 'ANN-1001',
    title: 'Monthly Community Meeting',
    content:
      'All homeowners and residents are invited to attend our monthly community meeting. We will discuss community updates, upcoming activities, maintenance concerns, and other important matters. Your participation and feedback are highly appreciated.',
    category: 'Community',
    priority: 'High',
    audience: 'All Residents',
    status: 'Published',
    publishDate: today(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ANN-1002',
    title: 'Scheduled Water Interruption',
    content:
      'Please be advised that there will be a temporary water interruption due to scheduled maintenance. Residents are encouraged to store enough water before the maintenance period. We apologize for the inconvenience.',
    category: 'Maintenance',
    priority: 'Urgent',
    audience: 'All Residents',
    status: 'Published',
    publishDate: today(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ANN-1003',
    title: 'Holiday Celebration',
    content:
      'HomeLink invites everyone to join our upcoming community holiday celebration. More details about the program, activities, and registration will be announced soon.',
    category: 'Events',
    priority: 'Normal',
    audience: 'All Residents',
    status: 'Draft',
    publishDate: today(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ANN-1004',
    title: 'Reminder: Monthly Association Dues',
    content:
      'This is a friendly reminder to settle your monthly association dues on or before the scheduled due date. You may visit the Billing & Payments section of the Resident Portal for more information.',
    category: 'Payments',
    priority: 'Normal',
    audience: 'All Residents',
    status: 'Archived',
    publishDate: today(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

function loadAnnouncements() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return defaultAnnouncements()

    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : defaultAnnouncements()
  } catch {
    return defaultAnnouncements()
  }
}

const emptyForm = () => ({
  title: '',
  content: '',
  category: 'Community',
  priority: 'Normal',
  audience: 'All Residents',
  publishDate: today(),
  status: 'Draft',
  image: '',
})

export function useAdminAnnouncements() {
  const announcements = ref(loadAnnouncements())

  const activeFilter = ref('All')
  const searchQuery = ref('')
  const categoryFilter = ref('All Categories')
  const priorityFilter = ref('All Priorities')
  const sortOrder = ref('Newest First')

  const showAnnouncementModal = ref(false)
  const showDetailsModal = ref(false)
  const editingAnnouncement = ref(null)
  const selectedAnnouncement = ref(null)
  const announcementForm = ref(emptyForm())
  const formError = ref('')
  const successMessage = ref('')

  let toastTimer = null

  function handleImageUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      formError.value = 'Please upload a JPG, PNG, or WEBP image.'
      event.target.value = ''
      return
    }

    const maxSize = 2 * 1024 * 1024

    if (file.size > maxSize) {
      formError.value = 'Image must not exceed 2 MB.'
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      announcementForm.value.image = reader.result
      formError.value = ''
    }

    reader.onerror = () => {
      formError.value = 'Unable to read this image. Please try another file.'
    }

    reader.readAsDataURL(file)
  }

  function removeAnnouncementImage() {
    announcementForm.value.image = ''
  }

  watch(
    announcements,
    (value) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    },
    { deep: true },
  )

  const publishedAnnouncements = computed(() =>
    announcements.value.filter((item) => item.status === 'Published'),
  )

  const draftAnnouncements = computed(() =>
    announcements.value.filter((item) => item.status === 'Draft'),
  )

  const archivedAnnouncements = computed(() =>
    announcements.value.filter((item) => item.status === 'Archived'),
  )

  const scheduledAnnouncements = computed(() =>
    publishedAnnouncements.value.filter((item) => item.publishDate > today()),
  )

  const filteredAnnouncements = computed(() => {
    let result = [...announcements.value]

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
        [item.title, item.content, item.id, item.category, item.audience, item.priority].some(
          (value) =>
            String(value || '')
              .toLowerCase()
              .includes(query),
        ),
      )
    }

    result.sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || a.publishDate).getTime()
      const dateB = new Date(b.updatedAt || b.createdAt || b.publishDate).getTime()

      return sortOrder.value === 'Oldest First' ? dateA - dateB : dateB - dateA
    })

    return result
  })

  function showToast(message) {
    successMessage.value = message
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      successMessage.value = ''
      toastTimer = null
    }, 3200)
  }

  function closeMessage() {
    successMessage.value = ''
    if (toastTimer) {
      clearTimeout(toastTimer)
      toastTimer = null
    }
  }

  function selectFilter(filter) {
    activeFilter.value = filter
  }

  function clearFilters() {
    searchQuery.value = ''
    categoryFilter.value = 'All Categories'
    priorityFilter.value = 'All Priorities'
    activeFilter.value = 'All'
    sortOrder.value = 'Newest First'
  }

  function openCreateModal() {
    editingAnnouncement.value = null
    announcementForm.value = emptyForm()
    formError.value = ''
    showAnnouncementModal.value = true
  }

  function openEditModal(announcement) {
    editingAnnouncement.value = announcement.id
    announcementForm.value = {
      title: announcement.title,
      content: announcement.content,
      category: announcement.category,
      priority: announcement.priority,
      audience: announcement.audience,
      publishDate: announcement.publishDate,
      status: announcement.status,
      image: announcement.image || '',
    }
    formError.value = ''
    showAnnouncementModal.value = true
  }

  function closeAnnouncementModal() {
    showAnnouncementModal.value = false
    editingAnnouncement.value = null
    formError.value = ''
  }

  function saveAnnouncement() {
    const form = announcementForm.value

    if (!form.title.trim()) {
      formError.value = 'Please enter an announcement title.'
      return
    }

    if (!form.content.trim()) {
      formError.value = 'Please enter the announcement details.'
      return
    }

    if (!form.publishDate) {
      formError.value = 'Please select a publication date.'
      return
    }

    const now = new Date().toISOString()

    if (editingAnnouncement.value) {
      const index = announcements.value.findIndex((item) => item.id === editingAnnouncement.value)

      if (index !== -1) {
        announcements.value[index] = {
          ...announcements.value[index],
          ...form,
          title: form.title.trim(),
          content: form.content.trim(),
          updatedAt: now,
        }
      }

      showToast('Announcement updated successfully.')
    } else {
      announcements.value.unshift({
        id: makeId(),
        ...form,
        title: form.title.trim(),
        content: form.content.trim(),
        createdAt: now,
        updatedAt: now,
      })

      showToast(
        form.status === 'Published'
          ? 'Announcement published successfully.'
          : 'Announcement saved as draft.',
      )
    }

    closeAnnouncementModal()
  }

  function viewAnnouncement(announcement) {
    selectedAnnouncement.value = announcement
    showDetailsModal.value = true
  }

  function closeDetailsModal() {
    showDetailsModal.value = false
    selectedAnnouncement.value = null
  }

  function updateStatus(announcement, status) {
    const item = announcements.value.find((entry) => entry.id === announcement.id)
    if (!item) return

    item.status = status
    item.updatedAt = new Date().toISOString()

    const messages = {
      Published: 'Announcement published.',
      Draft: 'Announcement moved to drafts.',
      Archived: 'Announcement archived.',
    }

    showToast(messages[status] || 'Announcement status updated.')
  }

  function publishAnnouncement(announcement) {
    updateStatus(announcement, 'Published')
  }

  function unpublishAnnouncement(announcement) {
    updateStatus(announcement, 'Draft')
  }

  function archiveAnnouncement(announcement) {
    updateStatus(announcement, 'Archived')
  }

  function restoreAnnouncement(announcement) {
    updateStatus(announcement, 'Draft')
  }

  function deleteAnnouncement(announcement) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${announcement.title}"? This action cannot be undone.`,
    )

    if (!confirmed) return

    announcements.value = announcements.value.filter((item) => item.id !== announcement.id)

    if (selectedAnnouncement.value?.id === announcement.id) {
      closeDetailsModal()
    }

    showToast('Announcement deleted successfully.')
  }

  function formatDate(dateString) {
    if (!dateString) return '—'

    const date = new Date(`${dateString}T00:00:00`)

    if (Number.isNaN(date.getTime())) return dateString

    return new Intl.DateTimeFormat('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date)
  }

  function formatDateTime(dateString) {
    if (!dateString) return '—'

    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date)
  }

  return {
    announcements,
    activeFilter,
    searchQuery,
    categoryFilter,
    priorityFilter,
    sortOrder,

    publishedAnnouncements,
    draftAnnouncements,
    archivedAnnouncements,
    scheduledAnnouncements,
    filteredAnnouncements,

    showAnnouncementModal,
    showDetailsModal,
    editingAnnouncement,
    selectedAnnouncement,
    announcementForm,
    formError,
    successMessage,

    handleImageUpload,
    removeAnnouncementImage,
    selectFilter,
    clearFilters,
    openCreateModal,
    openEditModal,
    closeAnnouncementModal,
    saveAnnouncement,
    viewAnnouncement,
    closeDetailsModal,
    publishAnnouncement,
    unpublishAnnouncement,
    archiveAnnouncement,
    restoreAnnouncement,
    deleteAnnouncement,
    formatDate,
    formatDateTime,
    closeMessage,
  }
}
