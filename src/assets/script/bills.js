import { ref, computed } from 'vue'

// ==========================================
// CURRENT BILLS
// ==========================================

export const bills = ref([
  {
    id: 1,
    type: 'water',
    title: 'Water Bill',
    amount: 500,
    block: '12',
    lot: '7',
    dueDate: 'Sept 3, 2026',
    period: 'September 2026',
    reference: 'HL-WTR-2026-001',
    color: 'blue',
    status: 'Due',
  },
  {
    id: 2,
    type: 'trash',
    title: 'Trash Bill',
    amount: 450,
    block: '12',
    lot: '7',
    dueDate: 'Sept 3, 2026',
    period: 'September 2026',
    reference: 'HL-TRS-2026-001',
    color: 'orange',
    status: 'Due',
  },
])

// ==========================================
// BILLING HISTORY
// ==========================================

export const billingHistory = ref([
  {
    id: 1,
    month: 'September 2026',
    period: 'September 2026',
    title: 'Water Bill',
    type: 'water',
    reference: 'HL-WTR-2026-000',
    amount: 350,
    status: 'Paid',
    datePaid: 'Sept 3, 2026',
  },
  {
    id: 2,
    month: 'August 2026',
    period: 'August 2026',
    title: 'Trash Bill',
    type: 'trash',
    reference: 'HL-TRS-2026-000',
    amount: 320,
    status: 'Paid',
    datePaid: 'Aug 10, 2026',
  },
  {
    id: 3,
    month: 'July 2026',
    period: 'July 2026',
    title: 'Water Bill',
    type: 'water',
    reference: 'HL-WTR-2026-002',
    amount: 320,
    status: 'Paid',
    datePaid: 'July 10, 2026',
  },
])

// ==========================================
// PAYMENT METHODS
// ==========================================

export const paymentMethods = [
  {
    id: 'gcash',
    name: 'GCash',
    description: 'Pay using your GCash account.',
    icon: 'G',
  },
  {
    id: 'maya',
    name: 'Maya',
    description: 'Pay using your Maya wallet.',
    icon: 'M',
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    description: 'Transfer directly to the subdivision bank account.',
    icon: '▤',
  },
]

export const paymentDetails = {
  gcash: {
    accountName: 'HomeLink Subdivision',
    accountNumber: '09XX XXX XXXX',
  },
  maya: {
    accountName: 'HomeLink Subdivision',
    accountNumber: '09XX XXX XXXX',
  },
  bank: {
    accountName: 'HomeLink Subdivision Association',
    accountNumber: 'XXXX-XXXX-XXXX',
    bankName: 'Your Subdivision Bank',
  },
}

// ==========================================
// BILLING OVERVIEW
// ==========================================

export const totalOutstanding = computed(() => {
  return bills.value
    .filter((bill) => ['Due', 'Overdue'].includes(bill.status))
    .reduce((total, bill) => total + Number(bill.amount || 0), 0)
})

export const dueSoon = computed(() => {
  return bills.value.filter((bill) => bill.status === 'Due').length
})

export const totalPaid = computed(() => {
  return billingHistory.value
    .filter((history) => history.status === 'Paid')
    .reduce((total, history) => total + Number(history.amount || 0), 0)
})

export const pendingVerification = computed(() => {
  return billingHistory.value.filter((history) => history.status === 'Pending Verification').length
})

// ==========================================
// BILLING FILTERS
// ==========================================

export const historyFilters = ['All', 'Unpaid', 'Paid', 'Pending Verification', 'Overdue']

export const billTypes = ['All', 'Water', 'Trash']

export const historyPeriods = computed(() => {
  const periods = billingHistory.value.map((history) => history.period || history.month)

  return ['All Periods', ...new Set(periods.filter(Boolean))]
})

// ==========================================
// BILLING PAGE LOGIC
// ==========================================

export function useBillsPage() {
  const drawerOpen = ref(false)
  const selectedBill = ref(null)
  const selectedPaymentMethod = ref('')

  const paymentName = ref('')
  const transactionNumber = ref('')
  const paymentAmount = ref('')
  const paymentDate = ref('')
  const paymentNotes = ref('')

  const proofFile = ref(null)
  const proofFileName = ref('')

  const showAllHistory = ref(false)

  const activeHistoryFilter = ref('All')
  const selectedPeriod = ref('All Periods')
  const selectedBillType = ref('All')
  const searchQuery = ref('')

  // ------------------------------------------
  // FILTERED CURRENT BILLS
  // ------------------------------------------

  const filteredBills = computed(() => {
    let result = bills.value

    if (selectedBillType.value !== 'All') {
      result = result.filter(
        (bill) => bill.type?.toLowerCase() === selectedBillType.value.toLowerCase(),
      )
    }

    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase()

      result = result.filter((bill) =>
        [bill.title, bill.type, bill.reference, bill.status]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query)),
      )
    }

    return result
  })

  // ------------------------------------------
  // FILTERED BILLING HISTORY
  // ------------------------------------------

  const filteredHistory = computed(() => {
    let result = billingHistory.value

    if (activeHistoryFilter.value !== 'All') {
      const statusMap = {
        Unpaid: ['Due', 'Unpaid'],
        Paid: ['Paid'],
        'Pending Verification': ['Pending Verification'],
        Overdue: ['Overdue'],
      }

      const allowedStatuses = statusMap[activeHistoryFilter.value] || []

      result = result.filter((history) => allowedStatuses.includes(history.status))
    }

    if (selectedPeriod.value !== 'All Periods') {
      result = result.filter(
        (history) => (history.period || history.month) === selectedPeriod.value,
      )
    }

    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase()

      result = result.filter((history) =>
        [
          history.title,
          history.type,
          history.month,
          history.period,
          history.reference,
          history.status,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query)),
      )
    }

    return result
  })

  // ------------------------------------------
  // OPEN PAYMENT DRAWER
  // ------------------------------------------

  function openPayment(bill) {
    selectedBill.value = bill
    drawerOpen.value = true

    selectedPaymentMethod.value = ''
    paymentName.value = ''
    transactionNumber.value = ''
    paymentAmount.value = String(bill.amount ?? '')
    paymentDate.value = new Date().toISOString().split('T')[0]
    paymentNotes.value = ''

    proofFile.value = null
    proofFileName.value = ''
  }

  function closePayment() {
    drawerOpen.value = false
  }

  // ------------------------------------------
  // PAYMENT METHOD
  // ------------------------------------------

  function selectPaymentMethod(method) {
    selectedPaymentMethod.value = method
  }

  // ------------------------------------------
  // PAYMENT PROOF UPLOAD
  // ------------------------------------------

  function handleProofUpload(event) {
    const file = event.target.files?.[0]

    if (!file) {
      proofFile.value = null
      proofFileName.value = ''
      return
    }

    proofFile.value = file
    proofFileName.value = file.name
  }

  // ------------------------------------------
  // PAYMENT SUBMISSION
  // ------------------------------------------

  function submitPayment() {
    if (!selectedBill.value) {
      alert('No bill selected.')
      return
    }

    if (!selectedPaymentMethod.value) {
      alert('Please select a payment method.')
      return
    }

    if (!paymentName.value.trim()) {
      alert('Please enter the account name used for payment.')
      return
    }

    if (!transactionNumber.value.trim()) {
      alert('Please enter your transaction or reference number.')
      return
    }

    if (!paymentAmount.value || Number(paymentAmount.value) <= 0) {
      alert('Please enter a valid payment amount.')
      return
    }

    if (Number(paymentAmount.value) !== Number(selectedBill.value.amount)) {
      alert('The payment amount must match the selected bill amount.')
      return
    }

    if (!paymentDate.value) {
      alert('Please select the payment date.')
      return
    }

    const bill = selectedBill.value

    // Update bill status.
    bill.status = 'Pending Verification'

    // Add submitted payment to billing history.
    billingHistory.value.unshift({
      id: Date.now(),
      month:
        bill.period ||
        new Date().toLocaleString('en-US', {
          month: 'long',
          year: 'numeric',
        }),
      period:
        bill.period ||
        new Date().toLocaleString('en-US', {
          month: 'long',
          year: 'numeric',
        }),
      title: bill.title,
      type: bill.type,
      reference: bill.reference,
      amount: Number(paymentAmount.value),
      status: 'Pending Verification',
      datePaid: paymentDate.value,
      paymentMethod: selectedPaymentMethod.value,
      accountName: paymentName.value.trim(),
      transactionNumber: transactionNumber.value.trim(),
      notes: paymentNotes.value.trim(),
      proofFileName: proofFileName.value,
    })

    alert('Payment submitted successfully! Waiting for verification.')

    closePayment()
  }

  // ------------------------------------------
  // FORMATTING
  // ------------------------------------------

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  function formatDate(date) {
    if (!date) return '—'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  function getStatusClass(status) {
    return String(status || '')
      .toLowerCase()
      .replace(/\s+/g, '-')
  }

  function clearFilters() {
    activeHistoryFilter.value = 'All'
    selectedPeriod.value = 'All Periods'
    selectedBillType.value = 'All'
    searchQuery.value = ''
  }

  // ------------------------------------------
  // RETURN PAGE STATE AND METHODS
  // ------------------------------------------

  return {
    drawerOpen,
    selectedBill,
    selectedPaymentMethod,

    paymentName,
    transactionNumber,
    paymentAmount,
    paymentDate,
    paymentNotes,

    proofFile,
    proofFileName,

    showAllHistory,

    activeHistoryFilter,
    selectedPeriod,
    selectedBillType,
    searchQuery,

    filteredBills,
    filteredHistory,

    openPayment,
    closePayment,
    selectPaymentMethod,
    handleProofUpload,
    submitPayment,

    formatAmount,
    formatDate,
    getStatusClass,
    clearFilters,
  }
}
