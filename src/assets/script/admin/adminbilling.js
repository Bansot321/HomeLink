// import { ref, computed } from 'vue'

// export function useAdminBilling() {
//   // ==========================================
//   // NAVIGATION
//   // ==========================================

//   const activeTab = ref('Overview')

//   const tabs = [
//     'Overview',
//     'Manage Bills',
//     'Recurring Fees',
//     'Payment Records',
//     'Payment Verification',
//     'Receipts',
//     'Collection Reports',
//   ]

//   function selectTab(tab) {
//     activeTab.value = tab
//     searchQuery.value = ''
//     selectedStatus.value = 'All Statuses'
//   }

//   // ==========================================
//   // SAMPLE RESIDENTS
//   // ==========================================

//   const residents = ref([
//     { id: 1, name: 'Maria Santos', address: 'Block 1 - Lot 05', email: 'maria.santos@email.com' },
//     { id: 2, name: 'Pedro Reyes', address: 'Block 2 - Lot 12', email: 'pedro.reyes@email.com' },
//     { id: 3, name: 'Ana Garcia', address: 'Block 3 - Lot 08', email: 'ana.garcia@email.com' },
//     { id: 4, name: 'Carlos Mendoza', address: 'Block 4 - Lot 03', email: 'carlos.m@email.com' },
//     { id: 5, name: 'Sofia Ramirez', address: 'Block 5 - Lot 10', email: 'sofia.r@email.com' },
//   ])

//   // ==========================================
//   // BILLS
//   // ==========================================

//   const bills = ref([
//     {
//       id: 'BILL-1001',
//       residentId: 1,
//       resident: 'Maria Santos',
//       description: 'Monthly Association Dues',
//       category: 'Association Dues',
//       amount: 1500,
//       issueDate: '2026-11-01',
//       dueDate: '2026-11-15',
//       status: 'Paid',
//     },
//     {
//       id: 'BILL-1002',
//       residentId: 2,
//       resident: 'Pedro Reyes',
//       description: 'Monthly Association Dues',
//       category: 'Association Dues',
//       amount: 1500,
//       issueDate: '2026-11-01',
//       dueDate: '2026-11-15',
//       status: 'Unpaid',
//     },
//     {
//       id: 'BILL-1003',
//       residentId: 3,
//       resident: 'Ana Garcia',
//       description: 'Water Maintenance Fee',
//       category: 'Utilities',
//       amount: 850,
//       issueDate: '2026-11-02',
//       dueDate: '2026-11-20',
//       status: 'Overdue',
//     },
//     {
//       id: 'BILL-1004',
//       residentId: 4,
//       resident: 'Carlos Mendoza',
//       description: 'Clubhouse Reservation Fee',
//       category: 'Facility Fee',
//       amount: 1200,
//       issueDate: '2026-11-05',
//       dueDate: '2026-11-25',
//       status: 'Payment Submitted',
//     },
//     {
//       id: 'BILL-1005',
//       residentId: 5,
//       resident: 'Sofia Ramirez',
//       description: 'Security Maintenance Fee',
//       category: 'Maintenance',
//       amount: 500,
//       issueDate: '2026-11-05',
//       dueDate: '2026-11-30',
//       status: 'Unpaid',
//     },
//   ])

//   const showBillModal = ref(false)
//   const editingBill = ref(false)
//   const selectedBill = ref(null)

//   const billForm = ref({
//     residentId: '',
//     description: '',
//     category: 'Association Dues',
//     amount: '',
//     issueDate: '',
//     dueDate: '',
//   })

//   function resetBillForm() {
//     billForm.value = {
//       residentId: '',
//       description: '',
//       category: 'Association Dues',
//       amount: '',
//       issueDate: '',
//       dueDate: '',
//     }
//   }

//   function openAddBill() {
//     editingBill.value = false
//     selectedBill.value = null
//     resetBillForm()
//     showBillModal.value = true
//   }

//   function openEditBill(bill) {
//     editingBill.value = true
//     selectedBill.value = bill

//     billForm.value = {
//       residentId: bill.residentId,
//       description: bill.description,
//       category: bill.category,
//       amount: bill.amount,
//       issueDate: bill.issueDate,
//       dueDate: bill.dueDate,
//     }

//     showBillModal.value = true
//   }

//   function saveBill() {
//     const resident = residents.value.find((item) => item.id === Number(billForm.value.residentId))

//     if (
//       !resident ||
//       !billForm.value.description.trim() ||
//       !billForm.value.amount ||
//       Number(billForm.value.amount) <= 0 ||
//       !billForm.value.issueDate ||
//       !billForm.value.dueDate
//     ) {
//       alert('Please complete all bill details with a valid amount.')
//       return
//     }

//     if (billForm.value.dueDate < billForm.value.issueDate) {
//       alert('Due date cannot be earlier than the issue date.')
//       return
//     }

//     if (editingBill.value && selectedBill.value) {
//       Object.assign(selectedBill.value, {
//         ...billForm.value,
//         residentId: resident.id,
//         resident: resident.name,
//         amount: Number(billForm.value.amount),
//       })
//     } else {
//       bills.value.unshift({
//         id: `BILL-${Date.now().toString().slice(-6)}`,
//         ...billForm.value,
//         residentId: resident.id,
//         resident: resident.name,
//         amount: Number(billForm.value.amount),
//         status: 'Unpaid',
//       })
//     }

//     showBillModal.value = false
//     resetBillForm()
//   }

//   function deleteBill(bill) {
//     if (bill.status === 'Paid') {
//       alert('Paid bills cannot be deleted from the billing records.')
//       return
//     }

//     if (confirm(`Delete bill ${bill.id}?`)) {
//       bills.value = bills.value.filter((item) => item.id !== bill.id)
//     }
//   }

//   // ==========================================
//   // RECURRING FEES
//   // ==========================================

//   const recurringFees = ref([
//     {
//       id: 1,
//       name: 'Monthly Association Dues',
//       category: 'Association Dues',
//       amount: 1500,
//       frequency: 'Monthly',
//       dueDay: 15,
//       status: 'Active',
//     },
//     {
//       id: 2,
//       name: 'Water Maintenance Fee',
//       category: 'Utilities',
//       amount: 850,
//       frequency: 'Monthly',
//       dueDay: 20,
//       status: 'Active',
//     },
//     {
//       id: 3,
//       name: 'Security Maintenance Fee',
//       category: 'Maintenance',
//       amount: 500,
//       frequency: 'Monthly',
//       dueDay: 30,
//       status: 'Active',
//     },
//   ])

//   const showRecurringModal = ref(false)
//   const editingRecurring = ref(false)
//   const selectedRecurring = ref(null)

//   const recurringForm = ref({
//     name: '',
//     category: 'Association Dues',
//     amount: '',
//     frequency: 'Monthly',
//     dueDay: 15,
//   })

//   function openRecurringModal(fee = null) {
//     editingRecurring.value = !!fee
//     selectedRecurring.value = fee

//     recurringForm.value = fee
//       ? { ...fee }
//       : {
//           name: '',
//           category: 'Association Dues',
//           amount: '',
//           frequency: 'Monthly',
//           dueDay: 15,
//         }

//     showRecurringModal.value = true
//   }

//   function saveRecurringFee() {
//     const form = recurringForm.value

//     if (
//       !form.name.trim() ||
//       !form.amount ||
//       Number(form.amount) <= 0 ||
//       Number(form.dueDay) < 1 ||
//       Number(form.dueDay) > 31
//     ) {
//       alert('Please enter valid recurring fee details.')
//       return
//     }

//     if (editingRecurring.value && selectedRecurring.value) {
//       Object.assign(selectedRecurring.value, {
//         ...form,
//         amount: Number(form.amount),
//         dueDay: Number(form.dueDay),
//       })
//     } else {
//       recurringFees.value.push({
//         ...form,
//         id: Date.now(),
//         amount: Number(form.amount),
//         dueDay: Number(form.dueDay),
//         status: 'Active',
//       })
//     }

//     showRecurringModal.value = false
//   }

//   function toggleRecurringFee(fee) {
//     fee.status = fee.status === 'Active' ? 'Inactive' : 'Active'
//   }

//   function deleteRecurringFee(fee) {
//     if (confirm(`Delete ${fee.name}?`)) {
//       recurringFees.value = recurringFees.value.filter((item) => item.id !== fee.id)
//     }
//   }

//   // ==========================================
//   // PAYMENT RECORDS
//   // ==========================================

//   const payments = ref([
//     {
//       id: 'PAY-2026-001',
//       billId: 'BILL-1001',
//       resident: 'Maria Santos',
//       description: 'Monthly Association Dues',
//       amount: 1500,
//       method: 'GCash',
//       reference: 'GC-839201',
//       date: '2026-11-10',
//       status: 'Verified',
//       proof: 'GCash payment proof',
//     },
//     {
//       id: 'PAY-2026-002',
//       billId: 'BILL-1004',
//       resident: 'Carlos Mendoza',
//       description: 'Clubhouse Reservation Fee',
//       amount: 1200,
//       method: 'Bank Transfer',
//       reference: 'BT-772019',
//       date: '2026-11-12',
//       status: 'Pending',
//       proof: 'Bank transfer receipt',
//     },
//     {
//       id: 'PAY-2026-003',
//       billId: 'BILL-1003',
//       resident: 'Ana Garcia',
//       description: 'Water Maintenance Fee',
//       amount: 850,
//       method: 'GCash',
//       reference: 'GC-112083',
//       date: '2026-11-13',
//       status: 'Rejected',
//       proof: 'GCash payment screenshot',
//     },
//   ])

//   // ==========================================
//   // PAYMENT VERIFICATION
//   // ==========================================

//   const selectedPayment = ref(null)
//   const showPaymentModal = ref(false)
//   const rejectionReason = ref('')

//   function openPaymentDetails(payment) {
//     selectedPayment.value = payment
//     rejectionReason.value = ''
//     showPaymentModal.value = true
//   }

//   function approvePayment(payment) {
//     payment.status = 'Verified'

//     const bill = bills.value.find((item) => item.id === payment.billId)

//     if (bill) {
//       bill.status = 'Paid'
//     }

//     showPaymentModal.value = false
//   }

//   function rejectPayment(payment) {
//     if (!rejectionReason.value.trim()) {
//       alert('Please provide a reason for rejecting this payment.')
//       return
//     }

//     payment.status = 'Rejected'
//     payment.rejectionReason = rejectionReason.value

//     const bill = bills.value.find((item) => item.id === payment.billId)

//     if (bill) {
//       bill.status = 'Unpaid'
//     }

//     showPaymentModal.value = false
//   }

//   // ==========================================
//   // RECEIPTS
//   // ==========================================

//   const verifiedPayments = computed(() =>
//     payments.value.filter((payment) => payment.status === 'Verified'),
//   )

//   function printReceipt(payment) {
//     if (payment.status !== 'Verified') {
//       alert('Only verified payments can have an official receipt.')
//       return
//     }

//     const receiptWindow = window.open('', '_blank')

//     if (!receiptWindow) {
//       alert('Please allow pop-ups to print receipts.')
//       return
//     }

//     const amount = formatCurrency(payment.amount)

//     receiptWindow.document.write(`
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>HomeLink Official Receipt</title>
//         <style>
//           body {
//             font-family: Arial, sans-serif;
//             padding: 40px;
//             color: #222;
//           }
//           .receipt {
//             max-width: 600px;
//             margin: auto;
//             border: 1px solid #ddd;
//             padding: 35px;
//           }
//           h1 { color: #173f68; margin-bottom: 5px; }
//           .subtitle { color: #777; }
//           .line {
//             display: flex;
//             justify-content: space-between;
//             padding: 12px 0;
//             border-bottom: 1px solid #eee;
//           }
//           .total {
//             font-size: 22px;
//             font-weight: bold;
//             margin-top: 20px;
//           }
//           @media print {
//             button { display: none; }
//           }
//         </style>
//       </head>
//       <body>
//         <div class="receipt">
//           <h1>HomeLink</h1>
//           <p class="subtitle">Official Payment Receipt</p>
//           <hr>
//           <div class="line"><span>Receipt No.</span><strong>${payment.id}</strong></div>
//           <div class="line"><span>Resident</span><strong>${payment.resident}</strong></div>
//           <div class="line"><span>Description</span><strong>${payment.description}</strong></div>
//           <div class="line"><span>Bill Reference</span><strong>${payment.billId}</strong></div>
//           <div class="line"><span>Payment Date</span><strong>${formatDate(payment.date)}</strong></div>
//           <div class="line"><span>Payment Method</span><strong>${payment.method}</strong></div>
//           <div class="line"><span>Reference Number</span><strong>${payment.reference}</strong></div>
//           <p class="total">Amount Paid: ${amount}</p>
//           <p>Payment Status: VERIFIED</p>
//           <p>Thank you for your payment.</p>
//           <button onclick="window.print()">Print Receipt</button>
//         </div>
//       </body>
//       </html>
//     `)

//     receiptWindow.document.close()
//   }

//   // ==========================================
//   // SEARCH AND FILTERS
//   // ==========================================

//   const searchQuery = ref('')
//   const selectedStatus = ref('All Statuses')
//   const selectedCategory = ref('All Categories')

//   function matchesSearch(item) {
//     const query = searchQuery.value.toLowerCase()

//     return (
//       !query || Object.values(item).some((value) => String(value).toLowerCase().includes(query))
//     )
//   }

//   function matchesStatus(item) {
//     return selectedStatus.value === 'All Statuses' || item.status === selectedStatus.value
//   }

//   const filteredBills = computed(() =>
//     bills.value.filter(
//       (item) =>
//         matchesSearch(item) &&
//         matchesStatus(item) &&
//         (selectedCategory.value === 'All Categories' || item.category === selectedCategory.value),
//     ),
//   )

//   const filteredPayments = computed(() =>
//     payments.value.filter((item) => matchesSearch(item) && matchesStatus(item)),
//   )

//   const filteredRecurringFees = computed(() =>
//     recurringFees.value.filter((item) => matchesSearch(item) && matchesStatus(item)),
//   )

//   const filteredReceipts = computed(() => verifiedPayments.value.filter(matchesSearch))

//   const pendingPayments = computed(() => payments.value.filter((item) => item.status === 'Pending'))

//   function clearFilters() {
//     searchQuery.value = ''
//     selectedStatus.value = 'All Statuses'
//     selectedCategory.value = 'All Categories'
//   }

//   // ==========================================
//   // OVERVIEW STATISTICS
//   // ==========================================

//   const totalCollections = computed(() =>
//     payments.value
//       .filter((item) => item.status === 'Verified')
//       .reduce((total, item) => total + Number(item.amount), 0),
//   )

//   const outstandingBalance = computed(() =>
//     bills.value
//       .filter((item) => ['Unpaid', 'Overdue', 'Payment Submitted'].includes(item.status))
//       .reduce((total, item) => total + Number(item.amount), 0),
//   )

//   const overdueTotal = computed(() =>
//     bills.value
//       .filter((item) => item.status === 'Overdue')
//       .reduce((total, item) => total + Number(item.amount), 0),
//   )

//   const pendingVerificationTotal = computed(() =>
//     pendingPayments.value.reduce((total, item) => total + Number(item.amount), 0),
//   )

//   const paidBillsCount = computed(() => bills.value.filter((item) => item.status === 'Paid').length)

//   const unpaidBillsCount = computed(
//     () => bills.value.filter((item) => ['Unpaid', 'Overdue'].includes(item.status)).length,
//   )

//   // ==========================================
//   // COLLECTION REPORTS
//   // ==========================================

//   const monthlyCollections = computed(() => {
//     const months = [
//       'Jan',
//       'Feb',
//       'Mar',
//       'Apr',
//       'May',
//       'Jun',
//       'Jul',
//       'Aug',
//       'Sep',
//       'Oct',
//       'Nov',
//       'Dec',
//     ]

//     return months.map((month, index) => {
//       const monthNumber = String(index + 1).padStart(2, '0')

//       const total = payments.value
//         .filter(
//           (payment) =>
//             payment.status === 'Verified' && payment.date.startsWith(`2026-${monthNumber}`),
//         )
//         .reduce((sum, payment) => sum + Number(payment.amount), 0)

//       return { month, total }
//     })
//   })

//   const maxMonthlyCollection = computed(() =>
//     Math.max(...monthlyCollections.value.map((item) => item.total), 1),
//   )

//   const totalBilled = computed(() =>
//     bills.value.reduce((sum, item) => sum + Number(item.amount), 0),
//   )

//   const collectionRate = computed(() => {
//     if (!totalBilled.value) return 0

//     return Math.round((totalCollections.value / totalBilled.value) * 100)
//   })

//   const categoryTotals = computed(() => {
//     const categories = {}

//     payments.value
//       .filter((payment) => payment.status === 'Verified')
//       .forEach((payment) => {
//         const bill = bills.value.find((item) => item.id === payment.billId)
//         const category = bill?.category || 'Other'

//         categories[category] = (categories[category] || 0) + payment.amount
//       })

//     return Object.entries(categories).map(([name, amount]) => ({
//       name,
//       amount,
//     }))
//   })

//   // ==========================================
//   // FORMATTERS
//   // ==========================================

//   function formatCurrency(value) {
//     return new Intl.NumberFormat('en-PH', {
//       style: 'currency',
//       currency: 'PHP',
//       minimumFractionDigits: 2,
//     }).format(Number(value) || 0)
//   }

//   function formatDate(value) {
//     if (!value) return '—'

//     return new Date(`${value}T00:00:00`).toLocaleDateString('en-PH', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric',
//     })
//   }

//   return {
//     activeTab,
//     tabs,
//     selectTab,
//     residents,
//     bills,
//     showBillModal,
//     editingBill,
//     billForm,
//     openAddBill,
//     openEditBill,
//     saveBill,
//     deleteBill,
//     recurringFees,
//     showRecurringModal,
//     recurringForm,
//     openRecurringModal,
//     saveRecurringFee,
//     toggleRecurringFee,
//     deleteRecurringFee,
//     payments,
//     selectedPayment,
//     showPaymentModal,
//     rejectionReason,
//     openPaymentDetails,
//     approvePayment,
//     rejectPayment,
//     verifiedPayments,
//     printReceipt,
//     searchQuery,
//     selectedStatus,
//     selectedCategory,
//     filteredBills,
//     filteredPayments,
//     filteredRecurringFees,
//     filteredReceipts,
//     pendingPayments,
//     clearFilters,
//     totalCollections,
//     outstandingBalance,
//     overdueTotal,
//     pendingVerificationTotal,
//     paidBillsCount,
//     unpaidBillsCount,
//     monthlyCollections,
//     maxMonthlyCollection,
//     totalBilled,
//     collectionRate,
//     categoryTotals,
//     formatCurrency,
//     formatDate,
//   }
// }

import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'homelink_admin_billing_v1'

const todayISO = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const makeId = (prefix) => {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

const clone = (value) => JSON.parse(JSON.stringify(value))

const defaultData = () => ({
  bills: [
    {
      id: 'BILL-1001',
      resident: 'Maria Santos',
      address: 'Block 1 - Lot 05',
      title: 'Monthly Association Dues',
      category: 'Association Dues',
      amount: 1500,
      issueDate: '2026-11-01',
      dueDate: '2026-11-15',
      status: 'Paid',
    },
    {
      id: 'BILL-1002',
      resident: 'Pedro Reyes',
      address: 'Block 2 - Lot 12',
      title: 'Monthly Association Dues',
      category: 'Association Dues',
      amount: 1500,
      issueDate: '2026-11-01',
      dueDate: '2026-11-15',
      status: 'Unpaid',
    },
    {
      id: 'BILL-1003',
      resident: 'Ana Garcia',
      address: 'Block 3 - Lot 08',
      title: 'Water Maintenance Fee',
      category: 'Utilities',
      amount: 850,
      issueDate: '2026-11-02',
      dueDate: '2026-11-20',
      status: 'Overdue',
    },
    {
      id: 'BILL-1004',
      resident: 'Carlos Mendoza',
      address: 'Block 4 - Lot 03',
      title: 'Clubhouse Reservation Fee',
      category: 'Facility Fee',
      amount: 1200,
      issueDate: '2026-11-05',
      dueDate: '2026-11-25',
      status: 'Payment Submitted',
    },
    {
      id: 'BILL-1005',
      resident: 'Sofia Ramirez',
      address: 'Block 5 - Lot 10',
      title: 'Security Maintenance Fee',
      category: 'Maintenance',
      amount: 500,
      issueDate: '2026-11-05',
      dueDate: '2026-11-30',
      status: 'Unpaid',
    },
  ],

  recurringFees: [
    {
      id: 'REC-001',
      name: 'Monthly Association Dues',
      category: 'Association Dues',
      amount: 1500,
      dueDay: 15,
      active: true,
    },
    {
      id: 'REC-002',
      name: 'Water Maintenance Fee',
      category: 'Utilities',
      amount: 850,
      dueDay: 20,
      active: true,
    },
    {
      id: 'REC-003',
      name: 'Security Maintenance Fee',
      category: 'Maintenance',
      amount: 500,
      dueDay: 30,
      active: true,
    },
  ],

  payments: [
    {
      id: 'PAY-2026-001',
      resident: 'Maria Santos',
      billId: 'BILL-1001',
      amount: 1500,
      method: 'GCash',
      reference: 'GC-839201',
      date: '2026-11-10',
      status: 'Verified',
      rejectionReason: '',
    },
    {
      id: 'PAY-2026-002',
      resident: 'Carlos Mendoza',
      billId: 'BILL-1004',
      amount: 1200,
      method: 'Bank Transfer',
      reference: 'BT-772019',
      date: '2026-11-12',
      status: 'Pending',
      rejectionReason: '',
    },
    {
      id: 'PAY-2026-003',
      resident: 'Ana Garcia',
      billId: 'BILL-1003',
      amount: 850,
      method: 'GCash',
      reference: 'GC-112083',
      date: '2026-11-13',
      status: 'Rejected',
      rejectionReason: 'The submitted payment reference could not be verified.',
    },
  ],
})

const loadData = () => {
  if (typeof window === 'undefined') return defaultData()

  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return defaultData()

    const parsed = JSON.parse(saved)
    const defaults = defaultData()

    return {
      bills: Array.isArray(parsed.bills) ? parsed.bills : defaults.bills,
      recurringFees: Array.isArray(parsed.recurringFees)
        ? parsed.recurringFees
        : defaults.recurringFees,
      payments: Array.isArray(parsed.payments) ? parsed.payments : defaults.payments,
    }
  } catch (error) {
    console.error('Unable to load billing data:', error)
    return defaultData()
  }
}

export function useAdminBilling() {
  // ==========================================
  // PERSISTENT FRONTEND DATA
  // ==========================================

  const initialData = loadData()

  const bills = ref(initialData.bills)
  const recurringFees = ref(initialData.recurringFees)
  const payments = ref(initialData.payments)

  watch(
    [bills, recurringFees, payments],
    () => {
      if (typeof window === 'undefined') return

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            bills: bills.value,
            recurringFees: recurringFees.value,
            payments: payments.value,
          }),
        )
      } catch (error) {
        console.error('Unable to save billing data:', error)
      }
    },
    { deep: true },
  )

  // ==========================================
  // TABS
  // ==========================================

  const tabs = [
    'Overview',
    'Manage Bills',
    'Recurring Fees',
    'Payment Records',
    'Payment Verification',
    'Receipts',
    'Collection Reports',
  ]

  const activeTab = ref('Overview')

  const searchQuery = ref('')
  const selectedStatus = ref('All Statuses')
  const selectedCategory = ref('All Categories')

  const selectTab = (tab) => {
    activeTab.value = tab
    clearFilters()
  }

  const clearFilters = () => {
    searchQuery.value = ''
    selectedStatus.value = 'All Statuses'
    selectedCategory.value = 'All Categories'
  }

  // ==========================================
  // BILL FILTERING
  // ==========================================

  const filteredBills = computed(() => {
    const search = searchQuery.value.trim().toLowerCase()

    return bills.value.filter((bill) => {
      const matchesSearch =
        !search ||
        [bill.id, bill.resident, bill.title, bill.category, bill.address]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search))

      const matchesStatus =
        selectedStatus.value === 'All Statuses' || bill.status === selectedStatus.value

      const matchesCategory =
        selectedCategory.value === 'All Categories' || bill.category === selectedCategory.value

      return matchesSearch && matchesStatus && matchesCategory
    })
  })

  // ==========================================
  // CREATE / EDIT / DELETE BILLS
  // ==========================================

  const showBillModal = ref(false)
  const editingBill = ref(false)

  const emptyBillForm = () => ({
    resident: '',
    title: '',
    category: '',
    amount: 0,
    issueDate: todayISO(),
    dueDate: todayISO(),
    status: 'Unpaid',
  })

  const billForm = ref(emptyBillForm())
  const editingBillId = ref(null)

  const openAddBill = () => {
    editingBill.value = false
    editingBillId.value = null
    billForm.value = emptyBillForm()
    showBillModal.value = true
  }

  const openEditBill = (bill) => {
    editingBill.value = true
    editingBillId.value = bill.id
    billForm.value = {
      resident: bill.resident || '',
      title: bill.title || '',
      category: bill.category || '',
      amount: Number(bill.amount) || 0,
      issueDate: bill.issueDate || todayISO(),
      dueDate: bill.dueDate || todayISO(),
      status: bill.status || 'Unpaid',
    }
    showBillModal.value = true
  }

  const saveBill = () => {
    const form = billForm.value

    if (
      !form.resident.trim() ||
      !form.title.trim() ||
      !form.category ||
      !form.issueDate ||
      !form.dueDate
    ) {
      alert('Please complete all required bill fields.')
      return
    }

    if (Number(form.amount) <= 0 || !Number.isFinite(Number(form.amount))) {
      alert('Please enter a valid amount greater than zero.')
      return
    }

    if (form.dueDate < form.issueDate) {
      alert('The due date cannot be earlier than the issue date.')
      return
    }

    if (editingBill.value) {
      const index = bills.value.findIndex((bill) => bill.id === editingBillId.value)

      if (index === -1) {
        alert('The bill could not be found.')
        return
      }

      const existing = bills.value[index]

      bills.value[index] = {
        ...existing,
        ...clone(form),
        resident: form.resident.trim(),
        title: form.title.trim(),
        amount: Number(form.amount),
      }

      // Keep payment records consistent with edited bill information.
      payments.value.forEach((payment) => {
        if (payment.billId === existing.id) {
          payment.resident = form.resident.trim()
        }
      })

      alert('Bill updated successfully.')
    } else {
      bills.value.unshift({
        id: makeId('BILL'),
        ...clone(form),
        resident: form.resident.trim(),
        title: form.title.trim(),
        amount: Number(form.amount),
      })

      alert('New bill created successfully.')
    }

    showBillModal.value = false
    billForm.value = emptyBillForm()
    editingBillId.value = null
  }

  const deleteBill = (billId) => {
    const bill = bills.value.find((item) => item.id === billId)

    if (!bill) {
      alert('Bill not found.')
      return
    }

    const relatedPayments = payments.value.filter((payment) => payment.billId === billId)

    const message = relatedPayments.length
      ? `This bill has ${relatedPayments.length} related payment record(s). Deleting it will also delete those payment records. Continue?`
      : `Are you sure you want to delete ${bill.id}?`

    if (!confirm(message)) return

    bills.value = bills.value.filter((item) => item.id !== billId)
    payments.value = payments.value.filter((payment) => payment.billId !== billId)

    alert('Bill deleted successfully.')
  }

  // ==========================================
  // RECURRING FEES
  // ==========================================

  const showRecurringModal = ref(false)

  const emptyRecurringForm = () => ({
    name: '',
    category: '',
    amount: 0,
    dueDay: 15,
  })

  const recurringForm = ref(emptyRecurringForm())

  const openRecurringModal = () => {
    recurringForm.value = emptyRecurringForm()
    showRecurringModal.value = true
  }

  const saveRecurringFee = () => {
    const form = recurringForm.value

    if (!form.name.trim() || !form.category) {
      alert('Please enter the fee name and category.')
      return
    }

    if (Number(form.amount) <= 0 || !Number.isFinite(Number(form.amount))) {
      alert('Please enter a valid recurring fee amount.')
      return
    }

    const dueDay = Number(form.dueDay)

    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      alert('The monthly due day must be between 1 and 31.')
      return
    }

    recurringFees.value.unshift({
      id: makeId('REC'),
      name: form.name.trim(),
      category: form.category,
      amount: Number(form.amount),
      dueDay,
      active: true,
    })

    showRecurringModal.value = false
    recurringForm.value = emptyRecurringForm()

    alert('Recurring fee added successfully.')
  }

  const filteredRecurringFees = computed(() => {
    const search = searchQuery.value.trim().toLowerCase()

    return recurringFees.value.filter((fee) => {
      return (
        !search ||
        fee.name.toLowerCase().includes(search) ||
        fee.category.toLowerCase().includes(search)
      )
    })
  })

  const toggleRecurringFee = (feeId) => {
    const fee = recurringFees.value.find((item) => item.id === feeId)

    if (!fee) return

    fee.active = !fee.active

    alert(fee.active ? `${fee.name} has been activated.` : `${fee.name} has been deactivated.`)
  }

  const deleteRecurringFee = (feeId) => {
    const fee = recurringFees.value.find((item) => item.id === feeId)

    if (!fee) return

    if (!confirm(`Delete the recurring fee "${fee.name}"?`)) return

    recurringFees.value = recurringFees.value.filter((item) => item.id !== feeId)

    alert('Recurring fee deleted successfully.')
  }

  // Generate this month's bills from all active recurring fees.
  // Each fee can only generate one bill per month.
  const generateRecurringBills = () => {
    const activeFees = recurringFees.value.filter((fee) => fee.active)

    if (!activeFees.length) {
      alert('There are no active recurring fees to generate.')
      return
    }

    const currentDate = new Date()
    const year = currentDate.getFullYear()
    const month = String(currentDate.getMonth() + 1).padStart(2, '0')
    const billingMonth = `${year}-${month}`

    const residents = [
      { name: 'Maria Santos', address: 'Block 1 - Lot 05' },
      { name: 'Pedro Reyes', address: 'Block 2 - Lot 12' },
      { name: 'Ana Garcia', address: 'Block 3 - Lot 08' },
      { name: 'Carlos Mendoza', address: 'Block 4 - Lot 03' },
      { name: 'Sofia Ramirez', address: 'Block 5 - Lot 10' },
    ]

    let generatedCount = 0

    activeFees.forEach((fee) => {
      residents.forEach((resident) => {
        const alreadyGenerated = bills.value.some(
          (bill) =>
            bill.recurringFeeId === fee.id &&
            bill.billingMonth === billingMonth &&
            bill.resident === resident.name,
        )

        if (alreadyGenerated) return

        const lastDay = new Date(year, currentDate.getMonth() + 1, 0).getDate()
        const dueDay = Math.min(Number(fee.dueDay), lastDay)

        bills.value.unshift({
          id: makeId('BILL'),
          resident: resident.name,
          address: resident.address,
          title: fee.name,
          category: fee.category,
          amount: Number(fee.amount),
          issueDate: todayISO(),
          dueDate: `${billingMonth}-${String(dueDay).padStart(2, '0')}`,
          status: 'Unpaid',
          recurringFeeId: fee.id,
          billingMonth,
        })

        generatedCount += 1
      })
    })

    if (generatedCount === 0) {
      alert(`Recurring bills for ${billingMonth} have already been generated.`)
      return
    }

    alert(`${generatedCount} recurring bill(s) generated for ${billingMonth}.`)
  }

  // ==========================================
  // PAYMENT RECORDS
  // ==========================================

  const selectedPayment = ref(null)
  const showPaymentModal = ref(false)
  const rejectionReason = ref('')

  const filteredPayments = computed(() => {
    const search = searchQuery.value.trim().toLowerCase()

    return payments.value.filter((payment) => {
      const matchesSearch =
        !search ||
        [payment.id, payment.resident, payment.billId, payment.method, payment.reference]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search))

      const matchesStatus =
        selectedStatus.value === 'All Statuses' || payment.status === selectedStatus.value

      return matchesSearch && matchesStatus
    })
  })

  const pendingPayments = computed(() =>
    payments.value.filter((payment) => payment.status === 'Pending'),
  )

  const openPaymentDetails = (payment) => {
    selectedPayment.value = payment
    rejectionReason.value = ''
    showPaymentModal.value = true
  }

  const approvePayment = () => {
    const payment = selectedPayment.value

    if (!payment || payment.status !== 'Pending') {
      alert('This payment is no longer awaiting verification.')
      return
    }

    const linkedBill = bills.value.find((bill) => bill.id === payment.billId)

    if (!linkedBill) {
      alert('The bill linked to this payment could not be found.')
      return
    }

    if (!confirm(`Approve payment ${payment.id} for ${formatCurrency(payment.amount)}?`)) {
      return
    }

    payment.status = 'Verified'
    payment.verifiedAt = todayISO()
    payment.rejectionReason = ''

    linkedBill.status = 'Paid'

    showPaymentModal.value = false
    selectedPayment.value = null
    rejectionReason.value = ''

    alert('Payment approved. The linked bill has been marked as Paid.')
  }

  const rejectPayment = () => {
    const payment = selectedPayment.value

    if (!payment || payment.status !== 'Pending') {
      alert('This payment is no longer awaiting verification.')
      return
    }

    const reason = rejectionReason.value.trim()

    if (!reason) {
      alert('Please enter a reason before rejecting this payment.')
      return
    }

    if (!confirm(`Reject payment ${payment.id}?`)) return

    payment.status = 'Rejected'
    payment.rejectionReason = reason
    payment.rejectedAt = todayISO()

    const linkedBill = bills.value.find((bill) => bill.id === payment.billId)

    if (linkedBill) {
      linkedBill.status = linkedBill.dueDate < todayISO() ? 'Overdue' : 'Unpaid'
    }

    showPaymentModal.value = false
    selectedPayment.value = null
    rejectionReason.value = ''

    alert('Payment rejected. The linked bill is now unpaid or overdue.')
  }

  // ==========================================
  // RECEIPTS
  // ==========================================

  const verifiedPayments = computed(() =>
    payments.value.filter((payment) => payment.status === 'Verified'),
  )

  const filteredReceipts = computed(() => {
    const search = searchQuery.value.trim().toLowerCase()

    return verifiedPayments.value.filter((payment) => {
      return (
        !search ||
        [payment.id, payment.resident, payment.billId, payment.method, payment.reference]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search))
      )
    })
  })

  const escapeHTML = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (character) => {
      const replacements = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }

      return replacements[character]
    })

  const printReceipt = (payment) => {
    if (!payment || payment.status !== 'Verified') {
      alert('Only verified payments can have receipts printed.')
      return
    }

    const bill = bills.value.find((item) => item.id === payment.billId)

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>HomeLink Payment Receipt - ${escapeHTML(payment.id)}</title>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #242424;
              padding: 40px;
              max-width: 650px;
              margin: auto;
            }
            .receipt {
              border: 1px solid #ddd;
              padding: 32px;
              border-radius: 12px;
            }
            h1 { color: #100b68; margin-bottom: 4px; }
            .subtitle { color: #777; margin-top: 0; }
            .line {
              display: flex;
              justify-content: space-between;
              gap: 20px;
              padding: 12px 0;
              border-bottom: 1px solid #eee;
            }
            .line span { color: #777; }
            .total {
              margin-top: 20px;
              padding: 18px;
              background: #f6f7fb;
              font-size: 22px;
              font-weight: bold;
              display: flex;
              justify-content: space-between;
            }
            .verified {
              color: #23834d;
              font-weight: bold;
              margin-top: 22px;
            }
            @media print {
              body { padding: 0; }
              .receipt { border: none; }
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            <h1>HomeLink</h1>
            <p class="subtitle">Subdivision Management System · Official Payment Receipt</p>
            <hr>
            <div class="line"><span>Receipt / Payment ID</span><strong>${escapeHTML(payment.id)}</strong></div>
            <div class="line"><span>Resident</span><strong>${escapeHTML(payment.resident)}</strong></div>
            <div class="line"><span>Bill ID</span><strong>${escapeHTML(payment.billId)}</strong></div>
            <div class="line"><span>Description</span><strong>${escapeHTML(bill?.title || 'Community Bill')}</strong></div>
            <div class="line"><span>Payment Method</span><strong>${escapeHTML(payment.method)}</strong></div>
            <div class="line"><span>Reference Number</span><strong>${escapeHTML(payment.reference)}</strong></div>
            <div class="line"><span>Payment Date</span><strong>${escapeHTML(formatDate(payment.date))}</strong></div>
            <div class="total"><span>Amount Paid</span><span>${escapeHTML(formatCurrency(payment.amount))}</span></div>
            <p class="verified">✓ PAYMENT VERIFIED</p>
            <p>Thank you for your payment.</p>
          </div>
          <script>
            window.onload = () => window.print()
          <\/script>
        </body>
      </html>
    `

    const printWindow = window.open('', '_blank', 'width=800,height=700')

    if (!printWindow) {
      alert('Your browser blocked the receipt window. Please allow pop-ups and try again.')
      return
    }

    printWindow.document.open()
    printWindow.document.write(receiptHTML)
    printWindow.document.close()
  }

  // ==========================================
  // FINANCIAL SUMMARY
  // ==========================================

  const totalCollections = computed(() =>
    verifiedPayments.value.reduce((total, payment) => total + Number(payment.amount || 0), 0),
  )

  const outstandingBalance = computed(() =>
    bills.value
      .filter((bill) => ['Unpaid', 'Overdue', 'Payment Submitted'].includes(bill.status))
      .reduce((total, bill) => total + Number(bill.amount || 0), 0),
  )

  const overdueTotal = computed(() => {
    const today = todayISO()

    return bills.value
      .filter(
        (bill) =>
          bill.status === 'Overdue' ||
          (bill.status !== 'Paid' && bill.status !== 'Payment Submitted' && bill.dueDate < today),
      )
      .reduce((total, bill) => total + Number(bill.amount || 0), 0)
  })

  const pendingVerificationTotal = computed(() =>
    pendingPayments.value.reduce((total, payment) => total + Number(payment.amount || 0), 0),
  )

  const paidBillsCount = computed(() => bills.value.filter((bill) => bill.status === 'Paid').length)

  const unpaidBillsCount = computed(
    () =>
      bills.value.filter((bill) => ['Unpaid', 'Overdue', 'Payment Submitted'].includes(bill.status))
        .length,
  )

  const totalBilled = computed(() =>
    bills.value.reduce((total, bill) => total + Number(bill.amount || 0), 0),
  )

  const collectionRate = computed(() =>
    totalBilled.value > 0 ? (totalCollections.value / totalBilled.value) * 100 : 0,
  )

  // ==========================================
  // COLLECTION REPORTS
  // ==========================================

  const monthlyCollections = computed(() => {
    const year = new Date().getFullYear()

    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]

    return months.map((month, index) => {
      const monthNumber = String(index + 1).padStart(2, '0')

      const value = verifiedPayments.value
        .filter((payment) => {
          return payment.date && payment.date.startsWith(`${year}-${monthNumber}`)
        })
        .reduce((total, payment) => total + Number(payment.amount || 0), 0)

      return { month, value }
    })
  })

  const maxMonthlyCollection = computed(() =>
    Math.max(0, ...monthlyCollections.value.map((month) => month.value)),
  )

  const categoryTotals = computed(() => {
    const totals = {}

    verifiedPayments.value.forEach((payment) => {
      const bill = bills.value.find((item) => item.id === payment.billId)

      const category = bill?.category || 'Other'

      totals[category] = (totals[category] || 0) + Number(payment.amount || 0)
    })

    const entries = Object.entries(totals).map(([category, total]) => ({
      category,
      total,
    }))

    const highest = Math.max(0, ...entries.map((item) => item.total))

    return entries
      .map((item) => ({
        ...item,
        percentage: highest > 0 ? (item.total / highest) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total)
  })

  // ==========================================
  // FORMATTERS
  // ==========================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0)
  }

  const formatDate = (dateString) => {
    if (!dateString) return '—'

    const date = new Date(`${dateString}T00:00:00`)

    if (Number.isNaN(date.getTime())) return dateString

    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return {
    // Tabs and filters
    activeTab,
    tabs,
    selectTab,
    searchQuery,
    selectedStatus,
    selectedCategory,
    clearFilters,

    // Bills
    bills,
    filteredBills,
    showBillModal,
    editingBill,
    billForm,
    openAddBill,
    openEditBill,
    saveBill,
    deleteBill,

    // Recurring fees
    recurringFees,
    filteredRecurringFees,
    showRecurringModal,
    recurringForm,
    openRecurringModal,
    saveRecurringFee,
    toggleRecurringFee,
    deleteRecurringFee,
    generateRecurringBills,

    // Payments
    payments,
    filteredPayments,
    pendingPayments,
    selectedPayment,
    showPaymentModal,
    rejectionReason,
    openPaymentDetails,
    approvePayment,
    rejectPayment,

    // Receipts
    verifiedPayments,
    filteredReceipts,
    printReceipt,

    // Summary
    totalCollections,
    outstandingBalance,
    overdueTotal,
    pendingVerificationTotal,
    paidBillsCount,
    unpaidBillsCount,

    // Reports
    monthlyCollections,
    maxMonthlyCollection,
    totalBilled,
    collectionRate,
    categoryTotals,

    // Formatters
    formatCurrency,
    formatDate,
  }
}
