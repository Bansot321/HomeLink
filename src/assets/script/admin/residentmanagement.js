import { ref, computed } from 'vue'

export function useResidentManagement() {
  const searchQuery = ref('')
  const selectedStatus = ref('All Statuses')

  const residents = ref([
    {
      id: 'RES-1001',
      name: 'Maria Santos',
      initials: 'MS',
      email: 'maria.santos@email.com',
      phone: '0917 123 4567',
      house: 'Block 1 - Lot 05',
      address: 'Phase 1, Block 1, Lot 05, HomeLink Subdivision',
      date: 'Nov 24, 2026',
      status: 'Verified',
      occupants: 4,
      type: 'Homeowner',
    },
    {
      id: 'RES-1002',
      name: 'Pedro Reyes',
      initials: 'PR',
      email: 'pedro.reyes@email.com',
      phone: '0918 234 5678',
      house: 'Block 2 - Lot 12',
      address: 'Phase 1, Block 2, Lot 12, HomeLink Subdivision',
      date: 'Nov 23, 2026',
      status: 'Pending',
      occupants: 3,
      type: 'Homeowner',
    },
    {
      id: 'RES-1003',
      name: 'Ana Garcia',
      initials: 'AG',
      email: 'ana.garcia@email.com',
      phone: '0919 345 6789',
      house: 'Block 3 - Lot 08',
      address: 'Phase 1, Block 3, Lot 08, HomeLink Subdivision',
      date: 'Nov 22, 2026',
      status: 'Verified',
      occupants: 5,
      type: 'Tenant',
    },
    {
      id: 'RES-1004',
      name: 'Carlos Mendoza',
      initials: 'CM',
      email: 'carlos.m@email.com',
      phone: '0920 456 7890',
      house: 'Block 4 - Lot 03',
      address: 'Phase 2, Block 4, Lot 03, HomeLink Subdivision',
      date: 'Nov 21, 2026',
      status: 'Pending',
      occupants: 2,
      type: 'Homeowner',
    },
    {
      id: 'RES-1005',
      name: 'Sofia Ramirez',
      initials: 'SR',
      email: 'sofia.ramirez@email.com',
      phone: '0921 567 8901',
      house: 'Block 5 - Lot 16',
      address: 'Phase 2, Block 5, Lot 16, HomeLink Subdivision',
      date: 'Nov 19, 2026',
      status: 'Verified',
      occupants: 3,
      type: 'Tenant',
    },
    {
      id: 'RES-1006',
      name: 'Daniel Cruz',
      initials: 'DC',
      email: 'daniel.cruz@email.com',
      phone: '0922 678 9012',
      house: 'Block 6 - Lot 02',
      address: 'Phase 2, Block 6, Lot 02, HomeLink Subdivision',
      date: 'Nov 18, 2026',
      status: 'Inactive',
      occupants: 4,
      type: 'Homeowner',
    },
    {
      id: 'RES-1007',
      name: 'Angela Flores',
      initials: 'AF',
      email: 'angela.flores@email.com',
      phone: '0923 789 0123',
      house: 'Block 7 - Lot 09',
      address: 'Phase 3, Block 7, Lot 09, HomeLink Subdivision',
      date: 'Nov 16, 2026',
      status: 'Rejected',
      occupants: 2,
      type: 'Tenant',
    },
    {
      id: 'RES-1008',
      name: 'Miguel Torres',
      initials: 'MT',
      email: 'miguel.torres@email.com',
      phone: '0924 890 1234',
      house: 'Block 8 - Lot 11',
      address: 'Phase 3, Block 8, Lot 11, HomeLink Subdivision',
      date: 'Nov 14, 2026',
      status: 'Verified',
      occupants: 6,
      type: 'Homeowner',
    },
  ])

  const selectedResident = ref(null)
  const showDetailsModal = ref(false)
  const pendingAction = ref(null)
  const successMessage = ref('')

  const statistics = computed(() => [
    {
      label: 'Total Residents',
      value: residents.value.length,
      icon: '♙',
      color: 'blue',
      description: 'Registered accounts',
    },
    {
      label: 'Verified Residents',
      value: residents.value.filter((r) => r.status === 'Verified').length,
      icon: '✓',
      color: 'green',
      description: 'Approved accounts',
    },
    {
      label: 'Pending Verification',
      value: residents.value.filter((r) => r.status === 'Pending').length,
      icon: '◷',
      color: 'orange',
      description: 'Awaiting review',
    },
    {
      label: 'Inactive Accounts',
      value: residents.value.filter((r) => r.status === 'Inactive').length,
      icon: '⊘',
      color: 'red',
      description: 'Currently inactive',
    },
  ])

  const filteredResidents = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()

    return residents.value.filter((resident) => {
      const matchesSearch =
        !query ||
        [
          resident.id,
          resident.name,
          resident.email,
          resident.phone,
          resident.house,
          resident.address,
        ].some((value) => value.toLowerCase().includes(query))

      const matchesStatus =
        selectedStatus.value === 'All Statuses' || resident.status === selectedStatus.value

      return matchesSearch && matchesStatus
    })
  })

  function viewResident(resident) {
    selectedResident.value = resident
    showDetailsModal.value = true
  }

  function closeDetails() {
    showDetailsModal.value = false
    selectedResident.value = null
  }

  function requestAction(resident, action) {
    pendingAction.value = { resident, action }
  }

  function cancelAction() {
    pendingAction.value = null
  }

  function confirmAction() {
    if (!pendingAction.value) return

    const { resident, action } = pendingAction.value
    const target = residents.value.find((item) => item.id === resident.id)

    if (!target) {
      pendingAction.value = null
      return
    }

    if (action === 'approve') {
      target.status = 'Verified'
      successMessage.value = `${target.name}'s registration has been approved.`
    } else if (action === 'reject') {
      target.status = 'Rejected'
      successMessage.value = `${target.name}'s registration has been rejected.`
    } else if (action === 'deactivate') {
      target.status = 'Inactive'
      successMessage.value = `${target.name}'s account has been deactivated.`
    } else if (action === 'activate') {
      target.status = 'Verified'
      successMessage.value = `${target.name}'s account has been activated.`
    }

    if (selectedResident.value?.id === target.id) {
      selectedResident.value = target
    }

    pendingAction.value = null
  }

  function closeMessage() {
    successMessage.value = ''
  }

  return {
    searchQuery,
    selectedStatus,
    residents,
    statistics,
    filteredResidents,
    selectedResident,
    showDetailsModal,
    pendingAction,
    successMessage,
    viewResident,
    closeDetails,
    requestAction,
    cancelAction,
    confirmAction,
    closeMessage,
  }
}
