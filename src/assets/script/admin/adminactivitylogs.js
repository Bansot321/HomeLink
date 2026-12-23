import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'homelink_admin_activity_logs_v1'

const sampleLogs = [
  {
    id: 1,
    admin: 'Juan Dela Cruz',
    initials: 'JD',
    role: 'Super Administrator',
    action: 'Created',
    module: 'Announcements',
    description: 'Created a new announcement titled "Community Clean-Up Drive".',
    date: '2026-11-30T09:15:00',
    status: 'Success',
    ipAddress: '192.168.1.10',
  },
  {
    id: 2,
    admin: 'Maria Santos',
    initials: 'MS',
    role: 'Administrator',
    action: 'Updated',
    module: 'Residents',
    description: 'Updated the contact information of resident Roberto Garcia.',
    date: '2026-11-30T08:42:00',
    status: 'Success',
    ipAddress: '192.168.1.14',
  },
  {
    id: 3,
    admin: 'Juan Dela Cruz',
    initials: 'JD',
    role: 'Super Administrator',
    action: 'Approved',
    module: 'Reservations',
    description: 'Approved a basketball court reservation request.',
    date: '2026-11-29T16:30:00',
    status: 'Success',
    ipAddress: '192.168.1.10',
  },
  {
    id: 4,
    admin: 'Carlo Reyes',
    initials: 'CR',
    role: 'Administrator',
    action: 'Rejected',
    module: 'Facilities',
    description: 'Rejected a facility request due to schedule conflict.',
    date: '2026-11-29T14:05:00',
    status: 'Success',
    ipAddress: '192.168.1.18',
  },
  {
    id: 5,
    admin: 'Maria Santos',
    initials: 'MS',
    role: 'Administrator',
    action: 'Updated',
    module: 'Billing & Payments',
    description: 'Verified a resident payment record.',
    date: '2026-11-28T11:20:00',
    status: 'Success',
    ipAddress: '192.168.1.14',
  },
  {
    id: 6,
    admin: 'Juan Dela Cruz',
    initials: 'JD',
    role: 'Super Administrator',
    action: 'Created',
    module: 'Admin Accounts',
    description: 'Created an administrator account for Carlo Reyes.',
    date: '2026-11-27T10:10:00',
    status: 'Success',
    ipAddress: '192.168.1.10',
  },
  {
    id: 7,
    admin: 'Carlo Reyes',
    initials: 'CR',
    role: 'Administrator',
    action: 'Resolved',
    module: 'Concerns',
    description: 'Marked a resident concern about street lighting as resolved.',
    date: '2026-11-26T15:45:00',
    status: 'Success',
    ipAddress: '192.168.1.18',
  },
  {
    id: 8,
    admin: 'Maria Santos',
    initials: 'MS',
    role: 'Administrator',
    action: 'Logged In',
    module: 'Authentication',
    description: 'Administrator signed in to the HomeLink admin portal.',
    date: '2026-11-26T08:00:00',
    status: 'Success',
    ipAddress: '192.168.1.14',
  },
  {
    id: 9,
    admin: 'Juan Dela Cruz',
    initials: 'JD',
    role: 'Super Administrator',
    action: 'Exported',
    module: 'Reports & Analytics',
    description: 'Exported the monthly collection report.',
    date: '2026-11-25T13:25:00',
    status: 'Success',
    ipAddress: '192.168.1.10',
  },
  {
    id: 10,
    admin: 'Carlo Reyes',
    initials: 'CR',
    role: 'Administrator',
    action: 'Logged Out',
    module: 'Authentication',
    description: 'Administrator signed out of the HomeLink admin portal.',
    date: '2026-11-24T17:00:00',
    status: 'Success',
    ipAddress: '192.168.1.18',
  },
]

function loadLogs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : [...sampleLogs]
  } catch {
    return [...sampleLogs]
  }
}

export function useAdminActivityLogs() {
  const logs = ref(loadLogs())

  const searchQuery = ref('')
  const selectedModule = ref('All Modules')
  const selectedAction = ref('All Actions')
  const selectedDate = ref('All Time')

  const selectedLog = ref(null)
  const showDetailsModal = ref(false)
  const showClearConfirmation = ref(false)
  const successMessage = ref('')

  const modules = [
    'All Modules',
    'Dashboard',
    'Residents',
    'Facilities',
    'Reservations',
    'Billing & Payments',
    'Announcements',
    'Concerns',
    'Reports & Analytics',
    'Admin Accounts',
    'Authentication',
  ]

  const actions = [
    'All Actions',
    'Created',
    'Updated',
    'Deleted',
    'Approved',
    'Rejected',
    'Resolved',
    'Exported',
    'Logged In',
    'Logged Out',
  ]

  watch(
    logs,
    (value) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    },
    { deep: true },
  )

  const filteredLogs = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const now = new Date()

    return logs.value
      .filter((log) => {
        const searchableText = [
          log.admin,
          log.role,
          log.action,
          log.module,
          log.description,
          log.ipAddress,
        ]
          .join(' ')
          .toLowerCase()

        const matchesSearch = !query || searchableText.includes(query)
        const matchesModule =
          selectedModule.value === 'All Modules' || log.module === selectedModule.value
        const matchesAction =
          selectedAction.value === 'All Actions' || log.action === selectedAction.value

        const logDate = new Date(log.date)
        let matchesDate = true

        if (selectedDate.value === 'Today') {
          matchesDate = logDate.toDateString() === now.toDateString()
        } else if (selectedDate.value === 'Last 7 Days') {
          const cutoff = new Date()
          cutoff.setDate(now.getDate() - 7)
          matchesDate = logDate >= cutoff && logDate <= now
        } else if (selectedDate.value === 'Last 30 Days') {
          const cutoff = new Date()
          cutoff.setDate(now.getDate() - 30)
          matchesDate = logDate >= cutoff && logDate <= now
        }

        return matchesSearch && matchesModule && matchesAction && matchesDate
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const todayCount = computed(() => {
    const today = new Date().toDateString()
    return logs.value.filter((log) => new Date(log.date).toDateString() === today).length
  })

  const uniqueAdmins = computed(() => new Set(logs.value.map((log) => log.admin)).size)

  const successfulCount = computed(
    () => logs.value.filter((log) => log.status === 'Success').length,
  )

  function formatDate(value) {
    return new Date(value).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  function formatTime(value) {
    return new Date(value).toLocaleTimeString('en-PH', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function formatDateTime(value) {
    return new Date(value).toLocaleString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function viewLog(log) {
    selectedLog.value = log
    showDetailsModal.value = true
  }

  function closeDetails() {
    showDetailsModal.value = false
    selectedLog.value = null
  }

  function clearFilters() {
    searchQuery.value = ''
    selectedModule.value = 'All Modules'
    selectedAction.value = 'All Actions'
    selectedDate.value = 'All Time'
  }

  function confirmClearLogs() {
    showClearConfirmation.value = true
  }

  function clearLogs() {
    logs.value = []
    showClearConfirmation.value = false
    notify('Activity logs cleared.')
  }

  function cancelClearLogs() {
    showClearConfirmation.value = false
  }

  function addLog(activity) {
    const newLog = {
      id: Date.now(),
      admin: activity.admin || 'Juan Dela Cruz',
      initials: activity.initials || 'JD',
      role: activity.role || 'Super Administrator',
      action: activity.action || 'Updated',
      module: activity.module || 'Dashboard',
      description: activity.description || 'Performed an administrative action.',
      date: new Date().toISOString(),
      status: activity.status || 'Success',
      ipAddress: activity.ipAddress || '127.0.0.1',
    }

    logs.value.unshift(newLog)
    return newLog
  }

  function exportCSV() {
    const headers = [
      'Administrator',
      'Role',
      'Action',
      'Module',
      'Description',
      'Date and Time',
      'Status',
      'IP Address',
    ]

    const rows = filteredLogs.value.map((log) => [
      log.admin,
      log.role,
      log.action,
      log.module,
      log.description,
      formatDateTime(log.date),
      log.status,
      log.ipAddress,
    ])

    const escapeCSV = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

    const csv = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ].join('\n')

    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `homelink-activity-logs-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    notify('Activity logs exported successfully.')
  }

  function notify(message) {
    successMessage.value = message
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  }

  return {
    logs,
    searchQuery,
    selectedModule,
    selectedAction,
    selectedDate,
    selectedLog,
    showDetailsModal,
    showClearConfirmation,
    successMessage,
    modules,
    actions,
    filteredLogs,
    todayCount,
    uniqueAdmins,
    successfulCount,
    formatDate,
    formatTime,
    formatDateTime,
    viewLog,
    closeDetails,
    clearFilters,
    confirmClearLogs,
    clearLogs,
    cancelClearLogs,
    addLog,
    exportCSV,
  }
}
