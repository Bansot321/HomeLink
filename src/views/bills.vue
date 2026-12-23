<script setup>
import { ref, computed } from 'vue'

import {
  bills,
  billingHistory,
  paymentMethods,
  paymentDetails,
  totalOutstanding,
  dueSoon,
  totalPaid,
  pendingVerification,
  historyFilters,
  billTypes,
  historyPeriods,
  useBillsPage,
} from '../assets/script/bills.js'

import '../assets/css/bills.css'

const {
  drawerOpen,
  selectedBill,
  selectedPaymentMethod,
  paymentName,
  transactionNumber,
  paymentAmount,
  paymentDate,
  paymentNotes,
  proofFileName,
  showAllHistory,
  openPayment,
  closePayment,
  selectPaymentMethod,
  handleProofUpload,
  submitPayment,
  formatAmount,
} = useBillsPage()

// ==========================================
// BILL FILTERS
// ==========================================

const activeBillFilter = ref('all')
const historyFilter = ref('all')

const billFilters = [
  { label: 'All Bills', value: 'all' },
  { label: 'Unpaid', value: 'unpaid' },
  { label: 'Pending', value: 'pending' },
  { label: 'Paid', value: 'paid' },
  { label: 'Overdue', value: 'overdue' },
]

// ==========================================
// STATUS HELPERS
// ==========================================

const normalizeStatus = (status) => {
  return String(status || '')
    .trim()
    .toLowerCase()
}

const isPaid = (status) => {
  return normalizeStatus(status) === 'paid'
}

const isPending = (status) => {
  return ['pending', 'pending verification', 'for verification'].includes(normalizeStatus(status))
}

const isRejected = (status) => {
  return normalizeStatus(status) === 'rejected'
}

const parseDueDate = (dateValue) => {
  if (!dateValue) return null

  const parsedDate = new Date(dateValue)

  if (Number.isNaN(parsedDate.getTime())) return null

  parsedDate.setHours(0, 0, 0, 0)
  return parsedDate
}

const isOverdue = (bill) => {
  if (isPaid(bill.status) || isPending(bill.status)) return false

  const dueDate = parseDueDate(bill.dueDate)
  if (!dueDate) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return dueDate < today
}

const isDueSoon = (bill) => {
  if (isPaid(bill.status) || isPending(bill.status)) return false

  const dueDate = parseDueDate(bill.dueDate)
  if (!dueDate) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))

  return daysUntilDue >= 0 && daysUntilDue <= 7
}

const getBillStatus = (bill) => {
  if (isPaid(bill.status)) return 'Paid'
  if (isPending(bill.status)) return 'Pending Verification'
  if (isRejected(bill.status)) return 'Rejected'
  if (isOverdue(bill)) return 'Overdue'

  return bill.status || 'Unpaid'
}

const getStatusClass = (status) => {
  return normalizeStatus(status).replace(/\s+/g, '-')
}

const getBillActionLabel = (bill) => {
  if (isPaid(bill.status)) return 'Payment Completed'
  if (isPending(bill.status)) return 'Awaiting Verification'
  if (isRejected(bill.status)) return 'Resubmit Payment'
  if (isOverdue(bill)) return 'Pay Overdue Bill'

  return 'Proceed Payment'
}

// ==========================================
// BILL FILTERING
// ==========================================

const filteredBills = computed(() => {
  return bills.value.filter((bill) => {
    const status = normalizeStatus(bill.status)

    switch (activeBillFilter.value) {
      case 'paid':
        return isPaid(status)

      case 'pending':
        return isPending(status)

      case 'overdue':
        return isOverdue(bill)

      case 'unpaid':
        return !isPaid(status) && !isPending(status) && !isRejected(status) && !isOverdue(bill)

      default:
        return true
    }
  })
})

// ==========================================
// BILLING OVERVIEW
// ==========================================

const outstandingBalance = computed(() => {
  return bills.value.reduce((total, bill) => {
    if (isPaid(bill.status) || isPending(bill.status) || isRejected(bill.status)) {
      return total
    }

    return total + Number(bill.amount || 0)
  }, 0)
})

const dueSoonTotal = computed(() => {
  return bills.value.filter(isDueSoon).reduce((total, bill) => total + Number(bill.amount || 0), 0)
})

const pendingVerificationTotal = computed(() => {
  return bills.value
    .filter((bill) => isPending(bill.status))
    .reduce((total, bill) => total + Number(bill.amount || 0), 0)
})

// ==========================================
// HISTORY FILTERING
// ==========================================

const filteredHistory = computed(() => {
  return billingHistory.value.filter((history) => {
    if (historyFilter.value === 'all') return true

    return normalizeStatus(history.status) === historyFilter.value
  })
})

const displayedHistory = computed(() => {
  return showAllHistory.value ? filteredHistory.value : filteredHistory.value.slice(0, 5)
})

// ==========================================
// PAYMENT ACTION
// ==========================================

const handleBillPayment = (bill) => {
  if (isPaid(bill.status) || isPending(bill.status)) {
    return
  }

  openPayment(bill)
}
</script>

<template>
  <div class="bills-page bills-layout">
    <div class="bills-content-wrapper">
      <!-- SIDEBAR -->
      <aside class="bills-sidebar">
        <a href="/" class="bills-brand">
          <div class="bills-brand-icon">
            <svg viewBox="0 0 64 64" fill="none">
              <path
                d="M8 29L32 8L56 29"
                stroke="#173F68"
                stroke-width="5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path d="M15 27V49H49V27" stroke="#173F68" stroke-width="5" stroke-linejoin="round" />
              <path d="M25 49V35H39V49" stroke="#173F68" stroke-width="4" />
              <path
                d="M11 49C11 56 18 58 25 58C32 58 35 55 35 51"
                stroke="#F58220"
                stroke-width="4"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <div class="bills-brand-text">
            <strong>Home<span>link</span></strong>
            <small>Find • Connect • Belong</small>
          </div>
        </a>

        <nav class="bills-nav">
          <RouterLink to="/home" class="bills-nav-link"> <span>⌂</span> Home </RouterLink>

          <RouterLink to="/facility" class="bills-nav-link">
            <span>✎</span> Request Facilities
          </RouterLink>

          <RouterLink to="/bills" class="bills-nav-link active">
            <span>▣</span> Track Bills
          </RouterLink>

          <RouterLink to="/announcement" class="bills-nav-link">
            <span>⚑</span> View Announcements
          </RouterLink>

          <RouterLink to="/reportconcern" class="bills-nav-link">
            <span>▤</span> Report Concern
          </RouterLink>

          <RouterLink to="/aboutme" class="bills-nav-link"> <span>♙</span> About Me </RouterLink>
        </nav>

        <div class="bills-sidebar-bottom">
          <RouterLink to="/settings" class="bills-nav-link"> <span>⚙</span> Settings </RouterLink>

          <RouterLink to="/logout" class="bills-nav-link"> <span>⇥</span> Log Out </RouterLink>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="bills-main">
        <!-- PAGE TITLE -->
        <div class="bills-heading">
          <div>
            <span class="bills-eyebrow">RESIDENT SERVICES</span>
            <h1>TRACK BILLS</h1>
            <p>Monitor your billing statements and payment records.</p>
          </div>
        </div>

        <!-- BILLING OVERVIEW -->
        <section class="billing-overview">
          <div class="overview-card outstanding-card">
            <div class="overview-card-top">
              <span class="overview-icon">₱</span>
              <span class="overview-label">Outstanding Balance</span>
            </div>

            <strong class="overview-amount"> ₱ {{ formatAmount(outstandingBalance) }} </strong>

            <small>Unpaid bills</small>
          </div>

          <div class="overview-card due-soon-card">
            <div class="overview-card-top">
              <span class="overview-icon">◷</span>
              <span class="overview-label">Due Soon</span>
            </div>

            <strong class="overview-amount"> ₱ {{ formatAmount(dueSoonTotal) }} </strong>

            <small>Due within 7 days</small>
          </div>

          <div class="overview-card paid-card">
            <div class="overview-card-top">
              <span class="overview-icon">✓</span>
              <span class="overview-label">Total Paid</span>
            </div>

            <strong class="overview-amount"> ₱ {{ formatAmount(totalPaid) }} </strong>

            <small>Recorded payments</small>
          </div>

          <div class="overview-card pending-card">
            <div class="overview-card-top">
              <span class="overview-icon">⌛</span>
              <span class="overview-label">Pending Verification</span>
            </div>

            <strong class="overview-amount">
              ₱ {{ formatAmount(pendingVerificationTotal) }}
            </strong>

            <small>Awaiting administrator review</small>
          </div>
        </section>

        <!-- CURRENT BILLS -->
        <section class="current-bills-section">
          <div class="section-heading">
            <div>
              <h2>Current Bills</h2>
              <p>Review your current charges and payment status.</p>
            </div>

            <span class="bill-count">
              {{ filteredBills.length }} {{ filteredBills.length === 1 ? 'Bill' : 'Bills' }}
            </span>
          </div>

          <!-- BILL FILTERS -->
          <div class="bill-filter-bar">
            <button
              v-for="filter in billFilters"
              :key="filter.value"
              type="button"
              class="bill-filter-button"
              :class="{ active: activeBillFilter === filter.value }"
              @click="activeBillFilter = filter.value"
            >
              {{ filter.label }}
            </button>
          </div>

          <!-- BILL CARDS -->
          <div v-if="filteredBills.length" class="bill-cards">
            <article
              v-for="bill in filteredBills"
              :key="bill.id"
              class="bill-card"
              :class="[
                bill.color,
                {
                  'bill-card-overdue': isOverdue(bill),
                  'bill-card-paid': isPaid(bill.status),
                  'bill-card-pending': isPending(bill.status),
                },
              ]"
            >
              <div class="bill-card-top">
                <div class="bill-icon">
                  <span v-if="bill.type === 'water'">💧</span>
                  <span v-else>🗑</span>
                </div>

                <div class="bill-title-group">
                  <div class="bill-title">{{ bill.title }}</div>
                  <small class="bill-reference">
                    {{ bill.reference || bill.referenceNumber || `BILL-${bill.id}` }}
                  </small>
                </div>

                <div class="bill-due">
                  <span class="payment-status" :class="getStatusClass(getBillStatus(bill))">
                    {{ getBillStatus(bill) }}
                  </span>
                  <small>Due: {{ bill.dueDate }}</small>
                </div>
              </div>

              <div class="bill-details">
                <div>
                  <span>Block No.</span>
                  <strong>{{ bill.block || '—' }}</strong>
                </div>

                <div>
                  <span>Lot No.</span>
                  <strong>{{ bill.lot || '—' }}</strong>
                </div>

                <div v-if="bill.period || bill.month">
                  <span>Billing Period</span>
                  <strong>{{ bill.period || bill.month }}</strong>
                </div>
              </div>

              <div class="bill-card-bottom">
                <div>
                  <span class="bill-amount-label">Total Amount</span>
                  <div class="bill-amount">₱ {{ formatAmount(bill.amount) }}</div>
                </div>

                <button
                  type="button"
                  class="proceed-button"
                  :class="{
                    'button-disabled': isPaid(bill.status) || isPending(bill.status),
                    'button-overdue': isOverdue(bill),
                  }"
                  :disabled="isPaid(bill.status) || isPending(bill.status)"
                  @click="handleBillPayment(bill)"
                >
                  {{ getBillActionLabel(bill) }}
                </button>
              </div>

              <p v-if="isPending(bill.status)" class="bill-card-note">
                Your submitted payment is waiting for administrator verification.
              </p>

              <p v-else-if="isPaid(bill.status)" class="bill-card-note">
                This bill has already been paid.
              </p>

              <p v-else-if="isRejected(bill.status)" class="bill-card-note rejected-note">
                Your previous payment was rejected. You may submit a new payment.
              </p>
            </article>
          </div>

          <div v-else class="billing-empty-state">
            <div class="empty-state-icon">▣</div>
            <h3>No bills found</h3>
            <p>There are no bills under this filter at the moment.</p>
            <button type="button" @click="activeBillFilter = 'all'">View All Bills</button>
          </div>
        </section>

        <!-- BILLING HISTORY -->
        <section class="billing-history">
          <div class="billing-history-header">
            <div>
              <h2>Billing History</h2>
              <p>Review your previous bills and payment records.</p>
            </div>

            <button
              v-if="filteredHistory.length > 5"
              type="button"
              @click="showAllHistory = !showAllHistory"
            >
              {{ showAllHistory ? 'Show Less ↑' : 'View All →' }}
            </button>
          </div>

          <!-- HISTORY FILTER -->
          <div class="history-filter-row">
            <label for="history-status">Payment Status</label>

            <select id="history-status" v-model="historyFilter">
              <option value="all">All Records</option>
              <option value="paid">Paid</option>
              <option value="pending verification">Pending Verification</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div class="billing-table-wrapper">
            <table class="billing-table">
              <thead>
                <tr>
                  <th>Billing Period</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date Paid</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="history in displayedHistory" :key="history.id">
                  <td>
                    <strong>{{ history.month }}</strong>
                  </td>

                  <td class="history-amount">₱ {{ formatAmount(history.amount) }}</td>

                  <td>
                    <span class="payment-status" :class="getStatusClass(history.status)">
                      {{ history.status }}
                    </span>
                  </td>

                  <td>{{ history.datePaid || '—' }}</td>
                </tr>

                <tr v-if="!displayedHistory.length">
                  <td colspan="4" class="history-empty">No payment records found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>

    <!-- FOOTER -->
    <footer class="bills-footer">
      <a href="/" class="bills-footer-brand">
        <svg viewBox="0 0 64 64" fill="none">
          <path
            d="M8 29L32 8L56 29"
            stroke="#173F68"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M15 27V49H49V27" stroke="#173F68" stroke-width="5" stroke-linejoin="round" />
          <path d="M25 49V35H39V49" stroke="#173F68" stroke-width="4" />
          <path
            d="M11 49C11 56 18 58 25 58C32 58 35 55 35 51"
            stroke="#F58220"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <div>
          <strong>Home<span>link</span></strong>
          <small>Find • Connect • Belong</small>
        </div>
      </a>

      <div class="bills-footer-center">
        <nav>
          <a href="/">Home</a>
          <a href="/facility">Services</a>
          <a href="/announcements">Announcements</a>
          <a href="/requests">My Requests</a>
          <a href="/profile">Profile</a>
        </nav>

        <p>© 2026 Homelink. All rights reserved.</p>
      </div>

      <div class="bills-footer-socials">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="Twitter">♥</a>
      </div>
    </footer>

    <!-- PAYMENT BACKDROP -->
    <Transition name="fade">
      <div v-if="drawerOpen" class="payment-backdrop" @click="closePayment"></div>
    </Transition>

    <!-- SLIDING PAYMENT DRAWER -->
    <div class="payment-drawer" :class="{ open: drawerOpen }" :aria-hidden="!drawerOpen">
      <div class="payment-drawer-content">
        <!-- HEADER -->
        <div class="payment-header">
          <button class="payment-back" type="button" @click="closePayment" aria-label="Back">
            ←
          </button>

          <h2>Payment Details</h2>

          <button class="payment-close" type="button" @click="closePayment" aria-label="Close">
            ×
          </button>
        </div>

        <!-- BILL SUMMARY -->
        <section v-if="selectedBill" class="payment-summary">
          <h3>Bill Summary</h3>

          <div class="payment-summary-row">
            <span>Bill Type</span>
            <strong>{{ selectedBill.title }}</strong>
          </div>

          <div class="payment-summary-row">
            <span>Block No.</span>
            <strong>{{ selectedBill.block }}</strong>
          </div>

          <div class="payment-summary-row">
            <span>Lot No.</span>
            <strong>{{ selectedBill.lot }}</strong>
          </div>

          <div class="payment-summary-row">
            <span>Due Date</span>
            <strong>{{ selectedBill.dueDate }}</strong>
          </div>

          <div class="payment-summary-row payment-total">
            <span>Total Amount Due</span>
            <strong>₱ {{ formatAmount(selectedBill.amount) }}</strong>
          </div>
        </section>

        <!-- PAYMENT METHOD -->
        <section>
          <h3 class="payment-section-title">Select Payment Method</h3>

          <div class="payment-methods">
            <button
              v-for="method in paymentMethods"
              :key="method.id"
              type="button"
              class="payment-method-card"
              :class="{ selected: selectedPaymentMethod === method.id }"
              @click="selectPaymentMethod(method.id)"
            >
              <div class="payment-method-icon">
                {{ method.icon }}
              </div>

              <strong>{{ method.name }}</strong>

              <small>{{ method.description }}</small>
            </button>
          </div>
        </section>

        <!-- ACCOUNT INFORMATION -->
        <section
          v-if="selectedPaymentMethod && paymentDetails[selectedPaymentMethod]"
          class="payment-account-box"
        >
          <h3>Payment Account Details</h3>

          <div class="payment-account-row">
            <span>Account Name</span>
            <strong>
              {{ paymentDetails[selectedPaymentMethod].accountName }}
            </strong>
          </div>

          <div class="payment-account-row">
            <span>
              {{ selectedPaymentMethod === 'bank' ? 'Bank Account Number' : 'Mobile Number' }}
            </span>

            <strong>
              {{ paymentDetails[selectedPaymentMethod].accountNumber }}
            </strong>
          </div>

          <div
            v-if="selectedPaymentMethod === 'bank' && paymentDetails.bank"
            class="payment-account-row"
          >
            <span>Bank Name</span>
            <strong>{{ paymentDetails.bank.bankName }}</strong>
          </div>
        </section>

        <!-- PAYMENT INSTRUCTIONS -->
        <div v-if="selectedPaymentMethod" class="payment-instructions">
          <strong>Instructions:</strong>
          Transfer the exact amount to the account above. After payment, fill out the form below
          with your transaction details. Your payment will be reviewed by the administrator.
        </div>

        <!-- PAYMENT FORM -->
        <form v-if="selectedPaymentMethod" class="payment-form" @submit.prevent="submitPayment">
          <h3>Payment Confirmation Form</h3>

          <div class="payment-field">
            <label>Account Name Used for Payment</label>
            <input v-model="paymentName" type="text" placeholder="Enter account name" required />
          </div>

          <div class="payment-field">
            <label>Transaction / Reference Number</label>
            <input
              v-model="transactionNumber"
              type="text"
              placeholder="Enter transaction reference number"
              required
            />
          </div>

          <div class="payment-form-row">
            <div class="payment-field">
              <label>Amount Paid (₱)</label>
              <input v-model="paymentAmount" type="number" min="0" step="0.01" required />
            </div>

            <div class="payment-field">
              <label>Payment Date</label>
              <input v-model="paymentDate" type="date" required />
            </div>
          </div>

          <div class="payment-field">
            <label>Proof of Payment (Optional)</label>
            <input type="file" accept="image/*" @change="handleProofUpload" />

            <small v-if="proofFileName"> Selected file: {{ proofFileName }} </small>
          </div>

          <div class="payment-field">
            <label>Notes (Optional)</label>
            <textarea
              v-model="paymentNotes"
              placeholder="Additional payment information..."
            ></textarea>
          </div>

          <button type="submit" class="payment-submit">Submit Payment</button>
        </form>

        <div v-else class="payment-instructions">
          Please select a payment method above to display the payment account details and
          confirmation form.
        </div>
      </div>
    </div>
  </div>
</template>
