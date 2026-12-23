import { ref, computed } from 'vue'

export function useFacilityManagement() {
  // ==========================================
  // SEARCH AND FILTERS
  // ==========================================

  const searchQuery = ref('')
  const selectedFacilityStatus = ref('All Statuses')
  const selectedRequestStatus = ref('All Requests')

  // ==========================================
  // FACILITIES
  // ==========================================

  const facilities = ref([
    {
      id: 1,
      name: 'Basketball Court',
      type: 'basketball',
      description: 'Outdoor basketball court for games, practices, and community activities.',
      location: 'Community Sports Area',
      status: 'Available',
      totalRequests: 2,
    },
    {
      id: 2,
      name: 'Chairs & Tables',
      type: 'chairs',
      description: 'Community chairs and tables available for resident events and activities.',
      location: 'Administration Office',
      status: 'Available',
      statusNote: 'Subject to equipment availability',
      totalRequests: 1,
    },
  ])

  // ==========================================
  // RESERVATION REQUESTS
  // ==========================================

  const requests = ref([
    {
      id: 1,
      resident: 'Resident Account',
      facility: 'Basketball Court',
      type: 'basketball',
      date: 'Sept. 14, 2026',
      time: '4:00 PM - 6:00 PM',
      purpose: 'Basketball game',
      status: 'Approved',
    },
    {
      id: 2,
      resident: 'Resident Account',
      facility: 'Basketball Court',
      type: 'basketball',
      date: 'Sept. 12, 2026',
      time: '2:00 PM - 5:00 PM',
      purpose: 'Community activity',
      status: 'Completed',
    },
    {
      id: 3,
      resident: 'Resident Account',
      facility: 'Chairs & Tables',
      type: 'chairs',
      date: 'Sept. 10, 2026',
      time: '10:00 AM - 12:00 PM',
      purpose: 'Community event',
      status: 'Completed',
    },
  ])

  // ==========================================
  // STATISTICS
  // ==========================================

  const statistics = computed(() => [
    {
      label: 'Total Facilities',
      value: facilities.value.length,
      description: 'Registered community facilities',
      icon: '⌂',
      color: 'blue',
    },
    {
      label: 'Available',
      value: facilities.value.filter((item) => item.status === 'Available').length,
      description: 'Currently available facilities',
      icon: '✓',
      color: 'green',
    },
    {
      label: 'Unavailable',
      value: facilities.value.filter((item) => item.status === 'Unavailable').length,
      description: 'Facilities currently unavailable',
      icon: '×',
      color: 'red',
    },
    {
      label: 'Pending Requests',
      value: requests.value.filter((item) => item.status === 'Pending').length,
      description: 'Requests awaiting approval',
      icon: '◷',
      color: 'orange',
    },
  ])

  // ==========================================
  // FILTERED FACILITIES
  // ==========================================

  const filteredFacilities = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    return facilities.value.filter((facility) => {
      const matchesSearch =
        !query ||
        [facility.name, facility.description, facility.location, facility.status].some((value) =>
          value.toLowerCase().includes(query),
        )

      const matchesStatus =
        selectedFacilityStatus.value === 'All Statuses' ||
        facility.status === selectedFacilityStatus.value

      return matchesSearch && matchesStatus
    })
  })

  // ==========================================
  // FILTERED REQUESTS
  // ==========================================

  const filteredRequests = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    return requests.value.filter((request) => {
      const matchesSearch =
        !query ||
        [request.resident, request.facility, request.date, request.time, request.status].some(
          (value) => value.toLowerCase().includes(query),
        )

      const matchesStatus =
        selectedRequestStatus.value === 'All Requests' ||
        request.status === selectedRequestStatus.value

      return matchesSearch && matchesStatus
    })
  })

  // ==========================================
  // FACILITY DETAILS MODAL
  // ==========================================

  const selectedFacility = ref(null)
  const showFacilityModal = ref(false)

  function viewFacility(facility) {
    selectedFacility.value = facility
    showFacilityModal.value = true
  }

  function closeFacilityModal() {
    showFacilityModal.value = false
    selectedFacility.value = null
  }

  // ==========================================
  // FACILITY AVAILABILITY
  // ==========================================

  const facilityToUpdate = ref(null)
  const showFacilityConfirmation = ref(false)

  function requestFacilityStatus(facility) {
    facilityToUpdate.value = facility
    showFacilityConfirmation.value = true
  }

  function cancelFacilityStatus() {
    showFacilityConfirmation.value = false
    facilityToUpdate.value = null
  }

  function confirmFacilityStatus() {
    if (!facilityToUpdate.value) return

    const facility = facilities.value.find((item) => item.id === facilityToUpdate.value.id)

    if (!facility) return

    facility.status = facility.status === 'Available' ? 'Unavailable' : 'Available'

    successMessage.value = `${facility.name} is now ${facility.status.toLowerCase()}.`

    cancelFacilityStatus()
    closeFacilityModal()
  }

  // ==========================================
  // REQUEST DETAILS MODAL
  // ==========================================

  const selectedRequest = ref(null)
  const showRequestModal = ref(false)

  function viewRequest(request) {
    selectedRequest.value = request
    showRequestModal.value = true
  }

  function closeRequestModal() {
    showRequestModal.value = false
    selectedRequest.value = null
  }

  // ==========================================
  // APPROVE / REJECT / COMPLETE REQUEST
  // ==========================================

  const requestToUpdate = ref(null)
  const pendingAction = ref('')
  const showRequestConfirmation = ref(false)

  function requestAction(request, action) {
    requestToUpdate.value = request
    pendingAction.value = action
    showRequestConfirmation.value = true
  }

  function cancelRequestAction() {
    showRequestConfirmation.value = false
    requestToUpdate.value = null
    pendingAction.value = ''
  }

  const successMessage = ref('')

  function confirmRequestAction() {
    if (!requestToUpdate.value || !pendingAction.value) return

    const request = requests.value.find((item) => item.id === requestToUpdate.value.id)

    if (!request) return

    const statusMap = {
      approve: 'Approved',
      reject: 'Rejected',
      complete: 'Completed',
    }

    request.status = statusMap[pendingAction.value]

    successMessage.value = `Request ${request.status.toLowerCase()} successfully.`

    cancelRequestAction()
    closeRequestModal()
  }

  // ==========================================
  // ADD FACILITY
  // ==========================================

  const showAddFacilityModal = ref(false)

  const newFacility = ref({
    name: '',
    description: '',
    location: '',
  })

  function openAddFacility() {
    newFacility.value = {
      name: '',
      description: '',
      location: '',
    }

    showAddFacilityModal.value = true
  }

  function closeAddFacility() {
    showAddFacilityModal.value = false
  }

  function addFacility() {
    const name = newFacility.value.name.trim()
    const description = newFacility.value.description.trim()
    const location = newFacility.value.location.trim()

    if (!name || !description || !location) {
      successMessage.value = 'Please complete all facility information.'
      return
    }

    facilities.value.push({
      id: Date.now(),
      name,
      type: 'other',
      description,
      location,
      status: 'Available',
      totalRequests: 0,
    })

    successMessage.value = `${name} added successfully.`
    closeAddFacility()
  }

  // ==========================================
  // RESET FILTERS AND MESSAGES
  // ==========================================

  function resetFilters() {
    searchQuery.value = ''
    selectedFacilityStatus.value = 'All Statuses'
    selectedRequestStatus.value = 'All Requests'
  }

  function closeMessage() {
    successMessage.value = ''
  }

  return {
    searchQuery,
    selectedFacilityStatus,
    selectedRequestStatus,
    facilities,
    requests,
    statistics,
    filteredFacilities,
    filteredRequests,

    selectedFacility,
    showFacilityModal,
    facilityToUpdate,
    showFacilityConfirmation,

    selectedRequest,
    showRequestModal,
    requestToUpdate,
    pendingAction,
    showRequestConfirmation,

    showAddFacilityModal,
    newFacility,
    successMessage,

    viewFacility,
    closeFacilityModal,
    requestFacilityStatus,
    cancelFacilityStatus,
    confirmFacilityStatus,

    viewRequest,
    closeRequestModal,
    requestAction,
    cancelRequestAction,
    confirmRequestAction,

    openAddFacility,
    closeAddFacility,
    addFacility,

    resetFilters,
    closeMessage,
  }
}
