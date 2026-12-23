import { ref, computed } from 'vue'

export function useAdminReservation() {
  // ==========================================
  // RESERVATION DATA
  // ==========================================

  const reservations = ref([
    {
      id: 'RES-1024',
      resident: 'Maria Santos',
      email: 'maria.santos@email.com',
      house: 'Block 1 - Lot 05',
      facility: 'Clubhouse',
      date: 'Nov 26, 2026',
      time: '2:00 PM - 5:00 PM',
      status: 'Pending',
      purpose: 'Family birthday celebration',
      submitted: 'Nov 24, 2026',
      notes: 'Request for a private family gathering.',
    },
    {
      id: 'RES-1023',
      resident: 'Pedro Reyes',
      email: 'pedro.reyes@email.com',
      house: 'Block 2 - Lot 12',
      facility: 'Basketball Court',
      date: 'Nov 27, 2026',
      time: '4:00 PM - 6:00 PM',
      status: 'Approved',
      purpose: 'Friendly basketball game',
      submitted: 'Nov 23, 2026',
      notes: 'Regular basketball activity with neighbors.',
    },
    {
      id: 'RES-1022',
      resident: 'Ana Garcia',
      email: 'ana.garcia@email.com',
      house: 'Block 3 - Lot 08',
      facility: 'Swimming Pool',
      date: 'Nov 28, 2026',
      time: '9:00 AM - 12:00 PM',
      status: 'Pending',
      purpose: 'Family swimming activity',
      submitted: 'Nov 23, 2026',
      notes: 'Family gathering.',
    },
    {
      id: 'RES-1021',
      resident: 'Carlos Mendoza',
      email: 'carlos.m@email.com',
      house: 'Block 4 - Lot 03',
      facility: 'Clubhouse',
      date: 'Nov 29, 2026',
      time: '1:00 PM - 4:00 PM',
      status: 'Approved',
      purpose: 'Community meeting',
      submitted: 'Nov 22, 2026',
      notes: 'Neighborhood committee meeting.',
    },
    {
      id: 'RES-1020',
      resident: 'Sofia Ramirez',
      email: 'sofia.ramirez@email.com',
      house: 'Block 2 - Lot 08',
      facility: 'Basketball Court',
      date: 'Nov 20, 2026',
      time: '3:00 PM - 5:00 PM',
      status: 'Completed',
      purpose: 'Sports activity',
      submitted: 'Nov 17, 2026',
      notes: 'Completed without reported issues.',
    },
    {
      id: 'RES-1019',
      resident: 'Daniel Cruz',
      email: 'daniel.cruz@email.com',
      house: 'Block 5 - Lot 02',
      facility: 'Clubhouse',
      date: 'Nov 18, 2026',
      time: '10:00 AM - 1:00 PM',
      status: 'Rejected',
      purpose: 'Birthday party',
      submitted: 'Nov 15, 2026',
      notes: 'Requested schedule was unavailable.',
    },
    {
      id: 'RES-1018',
      resident: 'Angela Flores',
      email: 'angela.flores@email.com',
      house: 'Block 3 - Lot 10',
      facility: 'Chairs & Tables',
      date: 'Nov 30, 2026',
      time: '8:00 AM - 12:00 PM',
      status: 'Pending',
      purpose: 'Community gathering',
      submitted: 'Nov 24, 2026',
      notes: 'Request for 30 chairs and 5 tables.',
    },
    {
      id: 'RES-1017',
      resident: 'Mark Villanueva',
      email: 'mark.v@email.com',
      house: 'Block 1 - Lot 09',
      facility: 'Swimming Pool',
      date: 'Nov 15, 2026',
      time: '1:00 PM - 3:00 PM',
      status: 'Cancelled',
      purpose: 'Family recreation',
      submitted: 'Nov 12, 2026',
      notes: 'Cancelled by resident.',
    },
  ])

  // ==========================================
  // FILTERS
  // ==========================================

  const searchQuery = ref('')
  const selectedStatus = ref('All Statuses')
  const selectedFacility = ref('All Facilities')

  const statusOptions = [
    'All Statuses',
    'Pending',
    'Approved',
    'Rejected',
    'Completed',
    'Cancelled',
  ]

  const facilityOptions = [
    'All Facilities',
    'Clubhouse',
    'Basketball Court',
    'Swimming Pool',
    'Chairs & Tables',
  ]

  const filteredReservations = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    return reservations.value.filter((reservation) => {
      const matchesSearch = [
        reservation.id,
        reservation.resident,
        reservation.email,
        reservation.house,
        reservation.facility,
      ].some((value) => value.toLowerCase().includes(query))

      const matchesStatus =
        selectedStatus.value === 'All Statuses' || reservation.status === selectedStatus.value

      const matchesFacility =
        selectedFacility.value === 'All Facilities' ||
        reservation.facility === selectedFacility.value

      return matchesSearch && matchesStatus && matchesFacility
    })
  })

  // ==========================================
  // STATISTICS
  // ==========================================

  const statistics = computed(() => [
    {
      label: 'Total Reservations',
      value: reservations.value.length,
      icon: '▣',
      color: 'blue',
      description: 'All reservation requests',
    },
    {
      label: 'Pending Requests',
      value: reservations.value.filter((item) => item.status === 'Pending').length,
      icon: '◷',
      color: 'orange',
      description: 'Awaiting approval',
    },
    {
      label: 'Approved',
      value: reservations.value.filter((item) => item.status === 'Approved').length,
      icon: '✓',
      color: 'green',
      description: 'Confirmed reservations',
    },
    {
      label: 'Rejected',
      value: reservations.value.filter((item) => item.status === 'Rejected').length,
      icon: '×',
      color: 'red',
      description: 'Declined requests',
    },
    {
      label: 'Completed',
      value: reservations.value.filter((item) => item.status === 'Completed').length,
      icon: '☑',
      color: 'purple',
      description: 'Finished reservations',
    },
  ])

  // ==========================================
  // DETAILS MODAL
  // ==========================================

  const showDetailsModal = ref(false)
  const selectedReservation = ref(null)

  function viewReservation(reservation) {
    selectedReservation.value = reservation
    showDetailsModal.value = true
  }

  function closeDetails() {
    showDetailsModal.value = false
    selectedReservation.value = null
  }

  // ==========================================
  // STATUS CONFIRMATION MODAL
  // ==========================================

  const showConfirmModal = ref(false)
  const pendingAction = ref('')
  const reservationToUpdate = ref(null)

  const actionDetails = computed(() => {
    const details = {
      Approved: {
        title: 'Approve Reservation?',
        message: 'Are you sure you want to approve this reservation request?',
        button: 'Approve Reservation',
      },
      Rejected: {
        title: 'Reject Reservation?',
        message: 'Are you sure you want to reject this reservation request?',
        button: 'Reject Reservation',
      },
      Completed: {
        title: 'Complete Reservation?',
        message: 'Are you sure this reservation has been completed?',
        button: 'Mark as Completed',
      },
      Cancelled: {
        title: 'Cancel Reservation?',
        message: 'Are you sure you want to cancel this reservation?',
        button: 'Cancel Reservation',
      },
    }

    return details[pendingAction.value] || {}
  })

  function confirmAction(reservation, action) {
    if (!reservation) return

    reservationToUpdate.value = reservation
    pendingAction.value = action
    showConfirmModal.value = true
  }

  // ==========================================
  // UPDATE RESERVATION STATUS
  // ==========================================

  const successMessage = ref('')

  function executeAction() {
    if (!reservationToUpdate.value || !pendingAction.value) return

    const reservation = reservations.value.find((item) => item.id === reservationToUpdate.value.id)

    if (!reservation) return

    reservation.status = pendingAction.value

    const messages = {
      Approved: `${reservation.id} has been approved successfully.`,
      Rejected: `${reservation.id} has been rejected.`,
      Completed: `${reservation.id} has been marked as completed.`,
      Cancelled: `${reservation.id} has been cancelled.`,
    }

    successMessage.value = messages[pendingAction.value]

    showConfirmModal.value = false
    reservationToUpdate.value = null
    pendingAction.value = ''

    if (selectedReservation.value && selectedReservation.value.id === reservation.id) {
      selectedReservation.value = reservation
    }
  }

  function closeConfirmModal() {
    showConfirmModal.value = false
    reservationToUpdate.value = null
    pendingAction.value = ''
  }

  function closeMessage() {
    successMessage.value = ''
  }

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  function clearFilters() {
    searchQuery.value = ''
    selectedStatus.value = 'All Statuses'
    selectedFacility.value = 'All Facilities'
  }

  return {
    reservations,
    searchQuery,
    selectedStatus,
    selectedFacility,
    statusOptions,
    facilityOptions,
    filteredReservations,
    statistics,

    showDetailsModal,
    selectedReservation,
    viewReservation,
    closeDetails,

    showConfirmModal,
    pendingAction,
    actionDetails,
    confirmAction,
    executeAction,
    closeConfirmModal,

    successMessage,
    closeMessage,
    clearFilters,
  }
}
