import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

export function useAdminDashboard() {
  const router = useRouter()

  const activePage = ref('Dashboard')
  const searchQuery = ref('')
  const showProfileMenu = ref(false)
  const showNotifications = ref(false)
  const showSidebar = ref(false)
  const selectedPeriod = ref('This Year')
  const successMessage = ref('')

  const admin = ref({
    name: 'Juan Dela Cruz',
    role: 'Super Administrator',
    initials: 'JD',
  })

  const navigation = [
    {
      title: 'OVERVIEW',
      items: [{ label: 'Dashboard', icon: '▦' }],
    },
    {
      title: 'MANAGEMENT',
      items: [
        { label: 'Residents', icon: '♙', count: '' },
        { label: 'Facilities', icon: '⌂', count: '' },
        { label: 'Reservations', icon: '▣', count: '' },
        { label: 'Billing & Payments', icon: '₱', count: '' },
        { label: 'Announcements', icon: '▤', count: '' },
        { label: 'Concerns', icon: '⚑', count: '' },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        { label: 'Reports & Analytics', icon: '▥' },
        { label: 'Admin Accounts', icon: '♧' },
        { label: 'Activity Logs', icon: '◷' },
        { label: 'Settings', icon: '⚙' },
      ],
    },
  ]

  const statistics = [
    {
      label: 'Total Residents',
      value: '248',
      change: '+12',
      description: 'Compared to last month',
      icon: '♙',
      color: 'blue',
    },
    {
      label: 'Pending Reservations',
      value: '12',
      change: '+3',
      description: 'Awaiting approval',
      icon: '▣',
      color: 'orange',
    },
    {
      label: 'Monthly Collections',
      value: '₱85,400',
      change: '+8.5%',
      description: 'Compared to last month',
      icon: '₱',
      color: 'green',
    },
    {
      label: 'Unresolved Concerns',
      value: '8',
      change: '5 urgent',
      description: 'Require attention',
      icon: '⚑',
      color: 'red',
    },
  ]

  const collectionData = [
    { month: 'Jan', value: 52 },
    { month: 'Feb', value: 68 },
    { month: 'Mar', value: 58 },
    { month: 'Apr', value: 76 },
    { month: 'May', value: 65 },
    { month: 'Jun', value: 84 },
    { month: 'Jul', value: 72 },
    { month: 'Aug', value: 92 },
    { month: 'Sep', value: 78 },
    { month: 'Oct', value: 88 },
    { month: 'Nov', value: 96 },
    { month: 'Dec', value: 0 },
  ]

  const reservationStats = [
    { label: 'Approved', value: 28, color: 'approved' },
    { label: 'Pending', value: 12, color: 'pending' },
    { label: 'Rejected', value: 4, color: 'rejected' },
    { label: 'Completed', value: 36, color: 'completed' },
  ]

  const residents = ref([
    {
      id: 1,
      name: 'Maria Santos',
      email: 'maria.santos@email.com',
      house: 'Block 1 - Lot 05',
      date: 'Nov 24, 2026',
      status: 'Verified',
      initials: 'MS',
    },
    {
      id: 2,
      name: 'Pedro Reyes',
      email: 'pedro.reyes@email.com',
      house: 'Block 2 - Lot 12',
      date: 'Nov 23, 2026',
      status: 'Pending',
      initials: 'PR',
    },
    {
      id: 3,
      name: 'Ana Garcia',
      email: 'ana.garcia@email.com',
      house: 'Block 3 - Lot 08',
      date: 'Nov 22, 2026',
      status: 'Verified',
      initials: 'AG',
    },
    {
      id: 4,
      name: 'Carlos Mendoza',
      email: 'carlos.m@email.com',
      house: 'Block 4 - Lot 03',
      date: 'Nov 21, 2026',
      status: 'Pending',
      initials: 'CM',
    },
  ])

  const reservations = ref([
    {
      id: 'RES-1024',
      resident: 'Maria Santos',
      facility: 'Clubhouse',
      date: 'Nov 26, 2026',
      time: '2:00 PM - 5:00 PM',
      status: 'Pending',
    },
    {
      id: 'RES-1023',
      resident: 'Pedro Reyes',
      facility: 'Basketball Court',
      date: 'Nov 27, 2026',
      time: '4:00 PM - 6:00 PM',
      status: 'Approved',
    },
    {
      id: 'RES-1022',
      resident: 'Ana Garcia',
      facility: 'Swimming Pool',
      date: 'Nov 28, 2026',
      time: '9:00 AM - 12:00 PM',
      status: 'Pending',
    },
    {
      id: 'RES-1021',
      resident: 'Carlos Mendoza',
      facility: 'Clubhouse',
      date: 'Nov 29, 2026',
      time: '1:00 PM - 4:00 PM',
      status: 'Approved',
    },
  ])

  const concerns = ref([
    {
      id: 'CON-008',
      title: 'Streetlight not working',
      resident: 'Maria Santos',
      category: 'Maintenance',
      priority: 'High',
      status: 'In Progress',
    },
    {
      id: 'CON-007',
      title: 'Water supply interruption',
      resident: 'Pedro Reyes',
      category: 'Utilities',
      priority: 'Urgent',
      status: 'Submitted',
    },
    {
      id: 'CON-006',
      title: 'Garbage collection schedule',
      resident: 'Ana Garcia',
      category: 'General',
      priority: 'Normal',
      status: 'Submitted',
    },
  ])

  const notifications = ref([
    {
      id: 1,
      title: 'New reservation request',
      message: 'Maria Santos submitted a clubhouse reservation.',
      time: '5 minutes ago',
      unread: true,
    },
    {
      id: 2,
      title: 'New resident registration',
      message: 'Pedro Reyes is waiting for account verification.',
      time: '30 minutes ago',
      unread: true,
    },
    {
      id: 3,
      title: 'New community concern',
      message: 'A water supply issue was reported.',
      time: '1 hour ago',
      unread: true,
    },
    {
      id: 4,
      title: 'Payment received',
      message: 'A resident submitted payment proof.',
      time: '3 hours ago',
      unread: false,
    },
  ])

  const unreadCount = computed(() => notifications.value.filter((item) => item.unread).length)

  const filteredResidents = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    if (!query) return residents.value

    return residents.value.filter((resident) =>
      [resident.name, resident.email, resident.house, resident.status].some((value) =>
        value.toLowerCase().includes(query),
      ),
    )
  })

  function selectPage(label) {
    activePage.value = label
    showSidebar.value = false

    if (label === 'Dashboard') return

    successMessage.value = `${label} module is part of the planned Admin Panel and will be developed next.`
  }

  function approveReservation(id) {
    const reservation = reservations.value.find((item) => item.id === id)

    if (!reservation) return

    reservation.status = 'Approved'
    successMessage.value = `${reservation.id} approved in this static demonstration.`
  }

  function rejectReservation(id) {
    const reservation = reservations.value.find((item) => item.id === id)

    if (!reservation) return

    reservation.status = 'Rejected'
    successMessage.value = `${reservation.id} rejected in this static demonstration.`
  }

  function updateConcern(id, status) {
    const concern = concerns.value.find((item) => item.id === id)

    if (!concern) return

    concern.status = status
    successMessage.value = `Concern ${id} updated to ${status}.`
  }

  function markAllRead() {
    notifications.value.forEach((item) => {
      item.unread = false
    })
  }

  function toggleNotifications() {
    showNotifications.value = !showNotifications.value
    showProfileMenu.value = false
  }

  function toggleProfileMenu() {
    showProfileMenu.value = !showProfileMenu.value
    showNotifications.value = false
  }

  function closeMessage() {
    successMessage.value = ''
  }

  function logout() {
    router.push('/admin/login')
  }

  function goToResidentPortal() {
    router.push('/')
  }

  return {
    activePage,
    searchQuery,
    showProfileMenu,
    showNotifications,
    showSidebar,
    selectedPeriod,
    admin,
    navigation,
    statistics,
    collectionData,
    reservationStats,
    residents,
    reservations,
    concerns,
    notifications,
    unreadCount,
    filteredResidents,
    successMessage,
    selectPage,
    approveReservation,
    rejectReservation,
    updateConcern,
    markAllRead,
    toggleNotifications,
    toggleProfileMenu,
    closeMessage,
    logout,
    goToResidentPortal,
  }
}
