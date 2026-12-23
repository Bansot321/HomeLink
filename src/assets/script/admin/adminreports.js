import { ref, computed } from 'vue'

export function useAdminReports() {
  const selectedPeriod = ref('This Year')

  // ==========================================
  // SAMPLE REPORT DATA
  // ==========================================

  const reportData = {
    'This Month': {
      collections: [
        { month: 'Week 1', amount: 18500 },
        { month: 'Week 2', amount: 22400 },
        { month: 'Week 3', amount: 19800 },
        { month: 'Week 4', amount: 24700 },
      ],
      reservations: {
        approved: 18,
        pending: 7,
        rejected: 3,
        completed: 22,
      },
      concerns: {
        Maintenance: 8,
        Sanitation: 5,
        Community: 4,
        Infrastructure: 3,
        Payments: 2,
        Other: 2,
      },
      payments: {
        Paid: 38,
        Pending: 12,
        Overdue: 6,
      },
      previousCollection: 78500,
      residents: 248,
      newResidents: 8,
    },

    'Last 3 Months': {
      collections: [
        { month: 'Sep', amount: 68200 },
        { month: 'Oct', amount: 78800 },
        { month: 'Nov', amount: 85400 },
      ],
      reservations: {
        approved: 68,
        pending: 18,
        rejected: 10,
        completed: 74,
      },
      concerns: {
        Maintenance: 19,
        Sanitation: 14,
        Community: 11,
        Infrastructure: 8,
        Payments: 6,
        Other: 5,
      },
      payments: {
        Paid: 112,
        Pending: 29,
        Overdue: 14,
      },
      previousCollection: 211500,
      residents: 248,
      newResidents: 21,
    },

    'This Year': {
      collections: [
        { month: 'Jan', amount: 52000 },
        { month: 'Feb', amount: 68000 },
        { month: 'Mar', amount: 58000 },
        { month: 'Apr', amount: 76000 },
        { month: 'May', amount: 65000 },
        { month: 'Jun', amount: 84000 },
        { month: 'Jul', amount: 72000 },
        { month: 'Aug', amount: 92000 },
        { month: 'Sep', amount: 78000 },
        { month: 'Oct', amount: 88000 },
        { month: 'Nov', amount: 85400 },
        { month: 'Dec', amount: 0 },
      ],
      reservations: {
        approved: 128,
        pending: 32,
        rejected: 18,
        completed: 156,
      },
      concerns: {
        Maintenance: 28,
        Sanitation: 21,
        Community: 17,
        Infrastructure: 14,
        Payments: 11,
        Other: 9,
      },
      payments: {
        Paid: 248,
        Pending: 48,
        Overdue: 22,
      },
      previousCollection: 795000,
      residents: 248,
      newResidents: 84,
    },

    'Last Year': {
      collections: [
        { month: 'Jan', amount: 44000 },
        { month: 'Feb', amount: 51000 },
        { month: 'Mar', amount: 49000 },
        { month: 'Apr', amount: 62000 },
        { month: 'May', amount: 57000 },
        { month: 'Jun', amount: 69000 },
        { month: 'Jul', amount: 64000 },
        { month: 'Aug', amount: 73000 },
        { month: 'Sep', amount: 67000 },
        { month: 'Oct', amount: 75000 },
        { month: 'Nov', amount: 71000 },
        { month: 'Dec', amount: 82000 },
      ],
      reservations: {
        approved: 106,
        pending: 25,
        rejected: 14,
        completed: 132,
      },
      concerns: {
        Maintenance: 24,
        Sanitation: 18,
        Community: 15,
        Infrastructure: 12,
        Payments: 9,
        Other: 7,
      },
      payments: {
        Paid: 215,
        Pending: 37,
        Overdue: 18,
      },
      previousCollection: 680000,
      residents: 164,
      newResidents: 59,
    },
  }

  // ==========================================
  // RECENT REPORT RECORDS
  // ==========================================

  const recentTransactions = ref([
    {
      id: 'PAY-2026-0148',
      resident: 'Maria Santos',
      description: 'Monthly Association Dues',
      date: 'Nov 28, 2026',
      amount: 1500,
      status: 'Paid',
    },
    {
      id: 'PAY-2026-0147',
      resident: 'Pedro Reyes',
      description: 'Maintenance Fee',
      date: 'Nov 27, 2026',
      amount: 800,
      status: 'Pending',
    },
    {
      id: 'PAY-2026-0146',
      resident: 'Ana Garcia',
      description: 'Monthly Association Dues',
      date: 'Nov 26, 2026',
      amount: 1500,
      status: 'Paid',
    },
    {
      id: 'PAY-2026-0145',
      resident: 'Carlos Mendoza',
      description: 'Late Payment Fee',
      date: 'Nov 25, 2026',
      amount: 250,
      status: 'Overdue',
    },
    {
      id: 'PAY-2026-0144',
      resident: 'Sofia Cruz',
      description: 'Monthly Association Dues',
      date: 'Nov 24, 2026',
      amount: 1500,
      status: 'Paid',
    },
  ])

  // ==========================================
  // COMPUTED REPORTS
  // ==========================================

  const currentData = computed(() => {
    return reportData[selectedPeriod.value]
  })

  const totalCollections = computed(() => {
    return currentData.value.collections.reduce((total, item) => total + item.amount, 0)
  })

  const collectionChange = computed(() => {
    const previous = currentData.value.previousCollection

    if (!previous) return 0

    return ((totalCollections.value - previous) / previous) * 100
  })

  const totalReservations = computed(() => {
    return Object.values(currentData.value.reservations).reduce((total, value) => total + value, 0)
  })

  const totalConcerns = computed(() => {
    return Object.values(currentData.value.concerns).reduce((total, value) => total + value, 0)
  })

  const totalPayments = computed(() => {
    return Object.values(currentData.value.payments).reduce((total, value) => total + value, 0)
  })

  const paidPayments = computed(() => currentData.value.payments.Paid)

  const paymentCompletion = computed(() => {
    if (!totalPayments.value) return 0

    return Math.round((paidPayments.value / totalPayments.value) * 100)
  })

  const collectionChart = computed(() => {
    const maxAmount = Math.max(...currentData.value.collections.map((item) => item.amount), 1)

    return currentData.value.collections.map((item) => ({
      ...item,
      percentage: Math.round((item.amount / maxAmount) * 100),
    }))
  })

  const reservationChart = computed(() => {
    const data = currentData.value.reservations

    return [
      { label: 'Approved', value: data.approved, color: 'approved' },
      { label: 'Pending', value: data.pending, color: 'pending' },
      { label: 'Rejected', value: data.rejected, color: 'rejected' },
      { label: 'Completed', value: data.completed, color: 'completed' },
    ]
  })

  const concernChart = computed(() => {
    const data = currentData.value.concerns

    return Object.entries(data).map(([label, value]) => ({
      label,
      value,
      percentage: totalConcerns.value ? Math.round((value / totalConcerns.value) * 100) : 0,
    }))
  })

  const paymentChart = computed(() => {
    const data = currentData.value.payments

    return [
      { label: 'Paid', value: data.Paid, color: 'paid' },
      { label: 'Pending', value: data.Pending, color: 'pending' },
      { label: 'Overdue', value: data.Overdue, color: 'overdue' },
    ]
  })

  const statistics = computed(() => [
    {
      label: 'Total Collections',
      value: totalCollections.value,
      description: 'Total recorded payments',
      icon: '₱',
      color: 'green',
    },
    {
      label: 'Total Reservations',
      value: totalReservations.value,
      description: 'All facility bookings',
      icon: '▣',
      color: 'blue',
    },
    {
      label: 'Reported Concerns',
      value: totalConcerns.value,
      description: 'Resident reports received',
      icon: '⚑',
      color: 'orange',
    },
    {
      label: 'Payment Completion',
      value: paymentCompletion.value,
      description: 'Percentage of paid records',
      icon: '✓',
      color: 'purple',
    },
  ])

  // ==========================================
  // FORMATTING
  // ==========================================

  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  function formatNumber(value) {
    return new Intl.NumberFormat('en-PH').format(value)
  }

  // ==========================================
  // EXPORT REPORT
  // ==========================================

  function exportReport() {
    const rows = [
      ['HOMELINK - REPORTS AND ANALYTICS'],
      ['Reporting Period', selectedPeriod.value],
      ['Total Collections', totalCollections.value],
      ['Total Reservations', totalReservations.value],
      ['Total Concerns', totalConcerns.value],
      ['Payment Completion', `${paymentCompletion.value}%`],
      [],
      ['COLLECTION REPORT'],
      ['Period', 'Collection Amount'],
      ...currentData.value.collections.map((item) => [item.month, item.amount]),
      [],
      ['RESERVATION REPORT'],
      ['Status', 'Count'],
      ...reservationChart.value.map((item) => [item.label, item.value]),
      [],
      ['CONCERN REPORT'],
      ['Category', 'Count'],
      ...concernChart.value.map((item) => [item.label, item.value]),
      [],
      ['PAYMENT REPORT'],
      ['Payment Status', 'Count'],
      ...paymentChart.value.map((item) => [item.label, item.value]),
      [],
      ['RECENT PAYMENT RECORDS'],
      ['Reference', 'Resident', 'Description', 'Date', 'Amount', 'Status'],
      ...recentTransactions.value.map((item) => [
        item.id,
        item.resident,
        item.description,
        item.date,
        item.amount,
        item.status,
      ]),
    ]

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? '').replaceAll('"', '""')
            return `"${text}"`
          })
          .join(','),
      )
      .join('\r\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `homelink-report-${selectedPeriod.value.toLowerCase().replaceAll(' ', '-')}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  function printReport() {
    window.print()
  }

  return {
    selectedPeriod,
    currentData,
    recentTransactions,
    totalCollections,
    collectionChange,
    totalReservations,
    totalConcerns,
    totalPayments,
    paidPayments,
    paymentCompletion,
    collectionChart,
    reservationChart,
    concernChart,
    paymentChart,
    statistics,
    formatCurrency,
    formatNumber,
    exportReport,
    printReport,
  }
}
