<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminBilling } from '../../assets/script/admin/adminbilling.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminbilling.css'

const router = useRouter()

// ==========================================
// SHARED ADMIN DASHBOARD
// ==========================================

const {
  activePage,
  searchQuery: dashboardSearchQuery,
  showProfileMenu,
  showNotifications,
  showSidebar,
  admin,
  navigation,
  notifications,
  unreadCount,
  selectPage,
  markAllRead,
  toggleNotifications,
  toggleProfileMenu,
  logout,
  goToResidentPortal,
} = useAdminDashboard()

// ==========================================
// BILLING DATA AND ACTIONS
// ==========================================

const {
  activeTab,
  tabs,
  selectTab,

  bills,
  filteredBills,
  searchQuery: billingSearchQuery,
  selectedStatus,
  selectedCategory,
  clearFilters,

  showBillModal,
  editingBill,
  billForm,
  openAddBill,
  openEditBill,
  saveBill,
  deleteBill,

  recurringFees,
  filteredRecurringFees,
  showRecurringModal,
  recurringForm,
  openRecurringModal,
  saveRecurringFee,
  toggleRecurringFee,
  deleteRecurringFee,
  generateRecurringBills,

  payments,
  filteredPayments,
  pendingPayments,
  selectedPayment,
  showPaymentModal,
  rejectionReason,
  openPaymentDetails,
  approvePayment,
  rejectPayment,

  verifiedPayments,
  filteredReceipts,
  printReceipt,

  totalCollections,
  outstandingBalance,
  overdueTotal,
  pendingVerificationTotal,
  paidBillsCount,
  unpaidBillsCount,

  monthlyCollections,
  maxMonthlyCollection,
  totalBilled,
  collectionRate,
  categoryTotals,

  formatCurrency,
  formatDate,
} = useAdminBilling()

// ==========================================
// PAGE INITIALIZATION
// ==========================================

onMounted(() => {
  selectPage('Billing & Payments')
})

// ==========================================
// SIDEBAR POSITIONING
// Same behavior as admindashboard.vue
// ==========================================

const sidebarElement = ref(null)

let sidebarNaturalTop = 0
let sidebarShift = 0
let sidebarResizeObserver = null
let sidebarAnimationFrame = null
let shouldRemeasure = false

const updateSidebarPosition = (remeasure = false) => {
  const sidebar = sidebarElement.value
  if (!sidebar) return

  if (window.innerWidth <= 700) {
    sidebar.style.setProperty('--admin-sidebar-shift', '0px')
    sidebarShift = 0
    return
  }

  const rect = sidebar.getBoundingClientRect()

  if (remeasure) {
    sidebarNaturalTop = rect.top + window.scrollY - sidebarShift
  }

  const newShift = Math.max(
    0,
    window.scrollY + window.innerHeight - sidebar.offsetHeight - sidebarNaturalTop,
  )

  sidebarShift = newShift
  sidebar.style.setProperty('--admin-sidebar-shift', `${newShift}px`)
}
const printReport = () => {
  window.print()
}

const scheduleSidebarUpdate = (remeasure = false) => {
  shouldRemeasure ||= remeasure

  if (sidebarAnimationFrame !== null) return

  sidebarAnimationFrame = requestAnimationFrame(() => {
    sidebarAnimationFrame = null

    const needsRemeasure = shouldRemeasure
    shouldRemeasure = false

    updateSidebarPosition(needsRemeasure)
  })
}
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
const handleSidebarScroll = () => scheduleSidebarUpdate()
const handleSidebarResize = () => scheduleSidebarUpdate(true)

onMounted(async () => {
  await nextTick()

  updateSidebarPosition(true)

  window.addEventListener('scroll', handleSidebarScroll, {
    passive: true,
  })

  window.addEventListener('resize', handleSidebarResize)

  if (window.ResizeObserver && sidebarElement.value) {
    sidebarResizeObserver = new ResizeObserver(() => {
      scheduleSidebarUpdate(true)
    })

    sidebarResizeObserver.observe(sidebarElement.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleSidebarScroll)
  window.removeEventListener('resize', handleSidebarResize)

  sidebarResizeObserver?.disconnect()

  if (sidebarAnimationFrame !== null) {
    cancelAnimationFrame(sidebarAnimationFrame)
  }
})

// ==========================================
// NAVIGATION
// ===================

function navigatePage(label) {
  showSidebar.value = false

  const routes = {
    Dashboard: '/admin/dashboard',
    Residents: '/admin/residents',
    Facilities: '/admin/facilities',
    Reservations: '/admin/reservations',
    'Billing & Payments': '/admin/billing',
    Announcements: '/admin/announcements',
    Concerns: '/admin/concerns',
    'Reports & Analytics': '/admin/reports',
    'Admin Accounts': '/admin/accounts',
    'Activity Logs': '/admin/activity-logs',
    Settings: '/admin/settings',
  }

  if (routes[label]) {
    router.push(routes[label])
  } else {
    selectPage(label)
  }
}

// ==========================================
// HELPERS
// ==========================================

const formatPercent = (value) => {
  return `${Number(value || 0).toFixed(1)}%`
}

const getStatusClass = (status) => {
  return String(status || '')
    .toLowerCase()
    .replaceAll(' ', '-')
}

const closeBillModal = () => {
  showBillModal.value = false
}

const closeRecurringModal = () => {
  showRecurringModal.value = false
}

const closePaymentModal = () => {
  showPaymentModal.value = false
  rejectionReason.value = ''
}
</script>

<template>
  <div class="admin-dashboard-page billing-dashboard-page">
    <!-- MOBILE OVERLAY -->
    <div v-if="showSidebar" class="admin-mobile-overlay" @click="showSidebar = false"></div>

    <!-- SIDEBAR -->
    <aside
      ref="sidebarElement"
      class="admin-sidebar"
      :class="{ 'admin-sidebar-open': showSidebar }"
    >
      <div class="admin-sidebar-brand">
        <div class="admin-brand-icon">
          <svg viewBox="0 0 64 64" fill="none">
            <path
              d="M8 29L32 8L56 29"
              stroke="#163F68"
              stroke-width="5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M15 25V52H49V25"
              stroke="#163F68"
              stroke-width="5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M25 52V36H39V52" stroke="#163F68" stroke-width="5" stroke-linejoin="round" />
            <path d="M32 15L48 30" stroke="#FF861A" stroke-width="5" stroke-linecap="round" />
          </svg>
        </div>

        <div class="admin-brand-text">
          <strong>Home<span>link</span></strong>
          <small>ADMINISTRATION</small>
        </div>

        <button
          class="admin-sidebar-close"
          aria-label="Close navigation"
          @click="showSidebar = false"
        >
          ×
        </button>
      </div>

      <div class="admin-sidebar-label">WORKSPACE</div>

      <nav class="admin-sidebar-navigation">
        <button
          v-for="item in navigation.flatMap((group) => group.items)"
          :key="item.label"
          class="admin-nav-item"
          :class="{ active: activePage === item.label }"
          @click="navigatePage(item.label)"
        >
          <span class="admin-nav-icon">{{ item.icon }}</span>
          <span class="admin-nav-label">{{ item.label }}</span>

          <span v-if="item.count" class="admin-nav-count">
            {{ item.count }}
          </span>

          <span v-if="activePage === item.label" class="admin-nav-active-indicator"></span>
        </button>
      </nav>

      <div class="admin-sidebar-bottom">
        <div class="admin-sidebar-help">
          <div class="admin-help-icon">?</div>
          <strong>Need assistance?</strong>
          <p>Contact the HomeLink system support team.</p>
          <button @click="selectPage('Help & Support')">Get Help →</button>
        </div>

        <button class="admin-sidebar-resident" @click="goToResidentPortal">
          <span>⌂</span>
          Resident Portal
        </button>

        <div class="admin-sidebar-profile">
          <div class="admin-avatar">
            {{ admin.initials }}
          </div>

          <div class="admin-sidebar-profile-info">
            <strong>{{ admin.name }}</strong>
            <small>{{ admin.role }}</small>
          </div>

          <button
            class="admin-sidebar-profile-menu-button"
            aria-label="Admin profile options"
            @click="toggleProfileMenu"
          >
            ⋯
          </button>

          <div v-if="showProfileMenu" class="admin-sidebar-profile-dropdown">
            <button @click="goToAccountSettings">⚙ Account Settings</button>
            <button @click="logout">⇥ Sign Out</button>
          </div>
        </div>
      </div>
    </aside>

    <!-- MAIN AREA -->
    <div class="admin-main-area">
      <!-- TOPBAR -->
      <header class="admin-topbar">
        <div class="admin-topbar-left">
          <button
            class="admin-mobile-menu"
            aria-label="Open navigation"
            @click="showSidebar = !showSidebar"
          >
            ☰
          </button>

          <div class="admin-breadcrumb">
            <span>HomeLink</span>
            <span>/</span>
            <strong>Billing & Payments</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input v-model="dashboardSearchQuery" type="search" placeholder="Search residents..." />
            <kbd>⌘ K</kbd>
          </div>

          <div class="admin-topbar-actions">
            <div class="admin-dropdown-container">
              <button
                class="admin-icon-button"
                :class="{ 'admin-icon-active': showNotifications }"
                aria-label="Notifications"
                @click="toggleNotifications"
              >
                ♧
                <span v-if="unreadCount" class="admin-notification-dot"></span>
              </button>

              <div v-if="showNotifications" class="admin-dropdown admin-notification-dropdown">
                <div class="admin-dropdown-header">
                  <div>
                    <strong>Notifications</strong>
                    <small> {{ unreadCount }} unread notifications </small>
                  </div>

                  <button @click="markAllRead">Mark all read</button>
                </div>

                <div class="admin-notification-list">
                  <div
                    v-for="notification in notifications"
                    :key="notification.id"
                    class="admin-notification-item"
                    :class="{ unread: notification.unread }"
                  >
                    <span class="admin-notification-icon">•</span>

                    <div>
                      <strong>{{ notification.title }}</strong>
                      <p>{{ notification.message }}</p>
                      <small>{{ notification.time }}</small>
                    </div>
                  </div>

                  <div v-if="!notifications.length" class="admin-empty-state">
                    No notifications available.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <main class="admin-dashboard-content billing-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading billing-heading">
          <div>
            <p class="admin-page-eyebrow">FINANCIAL MANAGEMENT</p>
            <h1>Billing & Payments</h1>
            <p class="admin-page-description">
              Manage community bills, monitor payments, verify submissions, and review collection
              reports.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-secondary-button" @click="activeTab = 'Collection Reports'">
              <span>▤</span>
              View Reports
            </button>

            <button class="admin-primary-button" @click="openAddBill">
              <span>＋</span>
              Create New Bill
            </button>
          </div>
        </div>

        <!-- BILLING TABS -->
        <div class="billing-tabs-wrapper">
          <div class="billing-tabs">
            <button
              v-for="tab in tabs"
              :key="tab"
              class="billing-tab"
              :class="{ active: activeTab === tab }"
              @click="selectTab(tab)"
            >
              <span v-if="tab === 'Overview'">▦</span>
              <span v-else-if="tab === 'Manage Bills'">▤</span>
              <span v-else-if="tab === 'Recurring Fees'">↻</span>
              <span v-else-if="tab === 'Payment Records'">▣</span>
              <span v-else-if="tab === 'Payment Verification'">✓</span>
              <span v-else-if="tab === 'Receipts'">▧</span>
              <span v-else>▥</span>
              {{ tab }}
            </button>
          </div>
        </div>

        <!-- =====================================
             OVERVIEW
        ====================================== -->
        <section v-if="activeTab === 'Overview'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Financial Overview</h2>
              <p>Summary of the community's billing and payment activity.</p>
            </div>
          </div>

          <div class="billing-stats-grid">
            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon collections-icon">₱</div>
                <span class="billing-stat-tag positive">Collected</span>
              </div>
              <p>Total Collections</p>
              <h3>{{ formatCurrency(totalCollections) }}</h3>
              <small>Payments successfully verified</small>
            </article>

            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon outstanding-icon">▤</div>
                <span class="billing-stat-tag warning">Outstanding</span>
              </div>
              <p>Outstanding Balance</p>
              <h3>{{ formatCurrency(outstandingBalance) }}</h3>
              <small>Unpaid resident bills</small>
            </article>

            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon overdue-icon">!</div>
                <span class="billing-stat-tag danger">Overdue</span>
              </div>
              <p>Overdue Bills</p>
              <h3>{{ formatCurrency(overdueTotal) }}</h3>
              <small>Payments past their due date</small>
            </article>

            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon pending-icon">◷</div>
                <span class="billing-stat-tag pending">For Review</span>
              </div>
              <p>Pending Verification</p>
              <h3>{{ formatCurrency(pendingVerificationTotal) }}</h3>
              <small>Submitted payments awaiting review</small>
            </article>
          </div>

          <div class="billing-overview-grid">
            <div class="billing-panel">
              <div class="billing-panel-heading">
                <div>
                  <h3>Recent Bills</h3>
                  <p>Latest billing records</p>
                </div>
                <button class="billing-link-button" @click="selectTab('Manage Bills')">
                  View All →
                </button>
              </div>

              <div class="billing-table-wrapper">
                <table class="billing-table">
                  <thead>
                    <tr>
                      <th>RESIDENT</th>
                      <th>DESCRIPTION</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="bill in bills.slice(0, 5)" :key="bill.id">
                      <td>{{ bill.resident }}</td>
                      <td>{{ bill.title }}</td>
                      <td class="billing-amount">
                        {{ formatCurrency(bill.amount) }}
                      </td>
                      <td>
                        <span class="billing-status" :class="getStatusClass(bill.status)">
                          {{ bill.status }}
                        </span>
                      </td>
                    </tr>
                    <tr v-if="!bills.length">
                      <td colspan="5" class="billing-empty">No bills available.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="billing-panel billing-quick-summary">
              <div class="billing-panel-heading">
                <div>
                  <h3>Payment Summary</h3>
                  <p>Current billing status</p>
                </div>
              </div>

              <div class="billing-summary-row">
                <div>
                  <span class="billing-summary-dot paid-dot"></span>
                  Paid Bills
                </div>
                <strong>{{ paidBillsCount }}</strong>
              </div>

              <div class="billing-summary-row">
                <div>
                  <span class="billing-summary-dot unpaid-dot"></span>
                  Unpaid Bills
                </div>
                <strong>{{ unpaidBillsCount }}</strong>
              </div>

              <div class="billing-summary-row">
                <div>
                  <span class="billing-summary-dot overdue-dot"></span>
                  Overdue Amount
                </div>
                <strong>{{ formatCurrency(overdueTotal) }}</strong>
              </div>

              <div class="billing-summary-row">
                <div>
                  <span class="billing-summary-dot pending-dot"></span>
                  For Verification
                </div>
                <strong>{{ pendingPayments.length }}</strong>
              </div>

              <button class="billing-review-button" @click="selectTab('Payment Verification')">
                Review Submitted Payments →
              </button>
            </div>
          </div>

          <div class="billing-panel">
            <div class="billing-panel-heading">
              <div>
                <h3>Monthly Collections</h3>
                <p>Collection performance throughout the year</p>
              </div>
              <span class="billing-chart-unit">PHP (₱)</span>
            </div>

            <div class="billing-month-chart">
              <div
                v-for="month in monthlyCollections"
                :key="month.month"
                class="billing-month-column"
              >
                <div class="billing-month-bar-area">
                  <div
                    class="billing-month-bar"
                    :style="{
                      height:
                        maxMonthlyCollection > 0
                          ? `${(month.value / maxMonthlyCollection) * 100}%`
                          : '0%',
                    }"
                    :title="`${month.month}: ${formatCurrency(month.value)}`"
                  ></div>
                </div>
                <small>{{ month.month }}</small>
              </div>
            </div>
          </div>
        </section>

        <!-- =====================================
             MANAGE BILLS
        ====================================== -->
        <section v-else-if="activeTab === 'Manage Bills'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Manage Bills</h2>
              <p>Create, update, and monitor resident billing records.</p>
            </div>
            <button class="billing-primary-button" @click="openAddBill">＋ Create Bill</button>
          </div>

          <div class="billing-panel">
            <div class="billing-toolbar">
              <div class="billing-filter-search">
                <span>⌕</span>
                <input
                  v-model="billingSearchQuery"
                  type="search"
                  placeholder="Search bill ID, resident, or description..."
                />
              </div>

              <select v-model="selectedStatus">
                <option value="All Statuses">All Statuses</option>
                <option>Paid</option>
                <option>Unpaid</option>
                <option>Overdue</option>
                <option>Payment Submitted</option>
              </select>

              <select v-model="selectedCategory">
                <option value="All Categories">All Categories</option>
                <option>Association Dues</option>
                <option>Utilities</option>
                <option>Facility Fee</option>
                <option>Maintenance</option>
                <option>Other</option>
              </select>

              <button class="billing-clear-button" @click="clearFilters">Clear</button>
            </div>

            <div class="billing-table-wrapper">
              <table class="billing-table">
                <thead>
                  <tr>
                    <th>RESIDENT</th>
                    <th>DESCRIPTION</th>
                    <th>CATEGORY</th>
                    <th>AMOUNT</th>
                    <th>DUE DATE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="bill in filteredBills" :key="bill.id">
                    <td>{{ bill.resident }}</td>
                    <td>{{ bill.title }}</td>
                    <td>{{ bill.category }}</td>
                    <td class="billing-amount">
                      {{ formatCurrency(bill.amount) }}
                    </td>
                    <td>{{ formatDate(bill.dueDate) }}</td>
                    <td>
                      <span class="billing-status" :class="getStatusClass(bill.status)">
                        {{ bill.status }}
                      </span>
                    </td>
                    <td>
                      <div class="billing-action-group">
                        <button
                          class="billing-action-button"
                          title="Edit bill"
                          @click="openEditBill(bill)"
                        >
                          ✎
                        </button>
                        <button
                          class="billing-action-button delete-action"
                          title="Delete bill"
                          @click="deleteBill(bill.id)"
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="filteredBills.length === 0">
                    <td colspan="8" class="billing-empty">No billing records match your search.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =====================================
             RECURRING FEES
        ====================================== -->
        <section v-else-if="activeTab === 'Recurring Fees'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Recurring Fees</h2>
              <p>Manage regular community fees and their billing schedules.</p>
            </div>

            <div class="billing-heading-actions">
              <button class="billing-secondary-button" @click="generateRecurringBills">
                ↻ Generate Monthly Bills
              </button>

              <button class="billing-primary-button" @click="openRecurringModal">
                ＋ Add Recurring Fee
              </button>
            </div>
          </div>

          <div class="billing-recurring-grid">
            <article
              v-for="fee in filteredRecurringFees"
              :key="fee.id"
              class="billing-recurring-card"
            >
              <div class="billing-recurring-card-top">
                <div class="billing-recurring-icon">↻</div>
                <span class="billing-status" :class="fee.active ? 'active' : 'inactive'">
                  {{ fee.active ? 'Active' : 'Inactive' }}
                </span>
              </div>

              <h3>{{ fee.name }}</h3>
              <p>{{ fee.category }}</p>

              <div class="billing-recurring-amount">
                {{ formatCurrency(fee.amount) }}
                <small>/ month</small>
              </div>

              <div class="billing-recurring-due">Due every month on day {{ fee.dueDay }}</div>

              <div class="billing-recurring-actions">
                <button class="billing-secondary-button" @click="toggleRecurringFee(fee.id)">
                  {{ fee.active ? 'Deactivate' : 'Activate' }}
                </button>
                <button class="billing-delete-text" @click="deleteRecurringFee(fee.id)">
                  Delete
                </button>
              </div>
            </article>

            <div v-if="filteredRecurringFees.length === 0" class="billing-empty-card">
              No recurring fees found.
            </div>
          </div>
        </section>

        <!-- =====================================
             PAYMENT RECORDS
        ====================================== -->
        <section v-else-if="activeTab === 'Payment Records'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Payment Records</h2>
              <p>Review payment history and transaction statuses.</p>
            </div>
          </div>

          <div class="billing-panel">
            <div class="billing-toolbar">
              <div class="billing-filter-search">
                <span>⌕</span>
                <input
                  v-model="billingSearchQuery"
                  type="search"
                  placeholder="Search payment ID, resident, or bill..."
                />
              </div>

              <select v-model="selectedStatus">
                <option value="All Statuses">All Statuses</option>
                <option>Verified</option>
                <option>Pending</option>
                <option>Rejected</option>
              </select>

              <button class="billing-clear-button" @click="clearFilters">Clear</button>
            </div>

            <div class="billing-table-wrapper">
              <table class="billing-table">
                <thead>
                  <tr>
                    <th>RESIDENT</th>
                    <th>AMOUNT</th>
                    <th>METHOD</th>
                    <th>REFERENCE NO.</th>
                    <th>DATE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="payment in filteredPayments" :key="payment.id">
                    <td>{{ payment.resident }}</td>
                    <td class="billing-amount">
                      {{ formatCurrency(payment.amount) }}
                    </td>
                    <td>{{ payment.method }}</td>
                    <td>{{ payment.reference }}</td>
                    <td>{{ formatDate(payment.date) }}</td>
                    <td>
                      <span class="billing-status" :class="getStatusClass(payment.status)">
                        {{ payment.status }}
                      </span>
                    </td>
                    <td>
                      <button class="billing-view-button" @click="openPaymentDetails(payment)">
                        View
                      </button>
                    </td>
                  </tr>
                  <tr v-if="filteredPayments.length === 0">
                    <td colspan="9" class="billing-empty">No payment records found.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =====================================
             PAYMENT VERIFICATION
        ====================================== -->
        <section v-else-if="activeTab === 'Payment Verification'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Payment Verification</h2>
              <p>Review submitted payments and confirm resident transactions.</p>
            </div>
            <div class="billing-pending-count">{{ pendingPayments.length }} Pending</div>
          </div>

          <div class="billing-panel">
            <div
              v-for="payment in pendingPayments"
              :key="payment.id"
              class="billing-verification-item"
            >
              <div class="billing-verification-icon">₱</div>

              <div class="billing-verification-details">
                <strong>{{ payment.resident }}</strong>
                <p>{{ payment.billId }} · {{ payment.method }}</p>
                <small>
                  Reference: {{ payment.reference }} ·
                  {{ formatDate(payment.date) }}
                </small>
              </div>

              <div class="billing-verification-amount">
                <strong>{{ formatCurrency(payment.amount) }}</strong>
                <span class="billing-status pending">Pending</span>
              </div>

              <button class="billing-view-button" @click="openPaymentDetails(payment)">
                Review
              </button>
            </div>

            <div v-if="pendingPayments.length === 0" class="billing-empty-block">
              <div>✓</div>
              <strong>All caught up!</strong>
              <p>There are no submitted payments waiting for verification.</p>
            </div>
          </div>
        </section>

        <!-- =====================================
             RECEIPTS
        ====================================== -->
        <section v-else-if="activeTab === 'Receipts'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Payment Receipts</h2>
              <p>View and print receipts for verified resident payments.</p>
            </div>
          </div>

          <div class="billing-panel">
            <div class="billing-toolbar">
              <div class="billing-filter-search">
                <span>⌕</span>
                <input
                  v-model="billingSearchQuery"
                  type="search"
                  placeholder="Search receipt or resident..."
                />
              </div>
              <button class="billing-clear-button" @click="clearFilters">Clear</button>
            </div>

            <div class="billing-table-wrapper">
              <table class="billing-table">
                <thead>
                  <tr>
                    <th>RECEIPT / PAYMENT ID</th>
                    <th>RESIDENT</th>
                    <th>BILL ID</th>
                    <th>PAYMENT METHOD</th>
                    <th>AMOUNT PAID</th>
                    <th>PAYMENT DATE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="payment in filteredReceipts" :key="payment.id">
                    <td class="billing-id">{{ payment.id }}</td>
                    <td>{{ payment.resident }}</td>
                    <td>{{ payment.billId }}</td>
                    <td>{{ payment.method }}</td>
                    <td class="billing-amount">
                      {{ formatCurrency(payment.amount) }}
                    </td>
                    <td>{{ formatDate(payment.date) }}</td>
                    <td>
                      <button class="billing-view-button" @click="printReceipt(payment)">
                        Print Receipt
                      </button>
                    </td>
                  </tr>
                  <tr v-if="filteredReceipts.length === 0">
                    <td colspan="7" class="billing-empty">No verified payment receipts found.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- =====================================
             COLLECTION REPORTS
        ====================================== -->
        <section v-else-if="activeTab === 'Collection Reports'" class="billing-section">
          <div class="billing-section-heading">
            <div>
              <h2>Collection Reports</h2>
              <p>Review collection performance and billing summaries.</p>
            </div>
            <button class="billing-secondary-button" @click="printReport">Print Report</button>
          </div>

          <div class="billing-stats-grid billing-report-stats">
            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon collections-icon">₱</div>
              </div>
              <p>Total Collected</p>
              <h3>{{ formatCurrency(totalCollections) }}</h3>
              <small>Verified payments</small>
            </article>

            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon outstanding-icon">▤</div>
              </div>
              <p>Total Billed</p>
              <h3>{{ formatCurrency(totalBilled) }}</h3>
              <small>All issued bills</small>
            </article>

            <article class="billing-stat-card">
              <div class="billing-stat-top">
                <div class="billing-stat-icon pending-icon">%</div>
              </div>
              <p>Collection Rate</p>
              <h3>{{ formatPercent(collectionRate) }}</h3>
              <small>Collected against total billed</small>
            </article>
          </div>

          <div class="billing-panel">
            <div class="billing-panel-heading">
              <div>
                <h3>Monthly Collection Report</h3>
                <p>Monthly verified payment totals</p>
              </div>
            </div>

            <div class="billing-month-chart report-chart">
              <div
                v-for="month in monthlyCollections"
                :key="month.month"
                class="billing-month-column"
              >
                <div class="billing-month-bar-area">
                  <div
                    class="billing-month-bar"
                    :style="{
                      height:
                        maxMonthlyCollection > 0
                          ? `${(month.value / maxMonthlyCollection) * 100}%`
                          : '0%',
                    }"
                    :title="`${month.month}: ${formatCurrency(month.value)}`"
                  ></div>
                </div>
                <small>{{ month.month }}</small>
                <span>{{ formatCurrency(month.value) }}</span>
              </div>
            </div>
          </div>

          <div class="billing-panel">
            <div class="billing-panel-heading">
              <div>
                <h3>Collections by Category</h3>
                <p>Breakdown of verified collections by billing category</p>
              </div>
            </div>

            <div class="billing-category-list">
              <div
                v-for="category in categoryTotals"
                :key="category.category"
                class="billing-category-row"
              >
                <div class="billing-category-info">
                  <strong>{{ category.category }}</strong>
                  <span>{{ formatCurrency(category.total) }}</span>
                </div>
                <div class="billing-category-track">
                  <div
                    class="billing-category-fill"
                    :style="{ width: `${category.percentage}%` }"
                  ></div>
                </div>
              </div>

              <div v-if="categoryTotals.length === 0" class="billing-empty">
                No category collection data available.
              </div>
            </div>
          </div>
        </section>

        <!-- FOOTER -->
        <footer class="admin-dashboard-footer">
          <span>© 2026 HomeLink. All rights reserved.</span>

          <div>
            <span>Subdivision Management System</span>
            <span class="admin-footer-separator">•</span>
            <span>Admin Portal</span>
          </div>
        </footer>
      </main>
    </div>

    <!-- =====================================
         CREATE / EDIT BILL MODAL
    ====================================== -->
    <div v-if="showBillModal" class="billing-modal-overlay" @click.self="closeBillModal">
      <div class="billing-modal">
        <div class="billing-modal-header">
          <div>
            <p class="admin-page-eyebrow">BILLING MANAGEMENT</p>
            <h2>{{ editingBill ? 'Edit Bill' : 'Create New Bill' }}</h2>
            <p>Enter the resident's billing information below.</p>
          </div>
          <button class="billing-modal-close" @click="closeBillModal">×</button>
        </div>

        <form class="billing-form" @submit.prevent="saveBill">
          <div class="billing-form-group">
            <label>Resident Name</label>
            <input
              v-model="billForm.resident"
              type="text"
              placeholder="Enter resident name"
              required
            />
          </div>

          <div class="billing-form-group">
            <label>Bill Description</label>
            <input
              v-model="billForm.title"
              type="text"
              placeholder="e.g. Monthly Association Dues"
              required
            />
          </div>

          <div class="billing-form-row">
            <div class="billing-form-group">
              <label>Category</label>
              <select v-model="billForm.category" required>
                <option disabled value="">Select category</option>
                <option>Association Dues</option>
                <option>Utilities</option>
                <option>Facility Fee</option>
                <option>Maintenance</option>
                <option>Other</option>
              </select>
            </div>

            <div class="billing-form-group">
              <label>Amount (₱)</label>
              <input
                v-model.number="billForm.amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div class="billing-form-row">
            <div class="billing-form-group">
              <label>Issue Date</label>
              <input v-model="billForm.issueDate" type="date" required />
            </div>

            <div class="billing-form-group">
              <label>Due Date</label>
              <input v-model="billForm.dueDate" type="date" required />
            </div>
          </div>

          <div class="billing-form-group">
            <label>Status</label>
            <select v-model="billForm.status">
              <option>Unpaid</option>
              <option>Paid</option>
              <option>Overdue</option>
              <option>Payment Submitted</option>
            </select>
          </div>

          <div class="billing-modal-actions">
            <button type="button" class="billing-secondary-button" @click="closeBillModal">
              Cancel
            </button>
            <button type="submit" class="billing-primary-button">
              {{ editingBill ? 'Save Changes' : 'Create Bill' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- =====================================
         RECURRING FEE MODAL
    ====================================== -->
    <div v-if="showRecurringModal" class="billing-modal-overlay" @click.self="closeRecurringModal">
      <div class="billing-modal">
        <div class="billing-modal-header">
          <div>
            <p class="admin-page-eyebrow">RECURRING BILLING</p>
            <h2>Add Recurring Fee</h2>
            <p>Set up a regular community fee.</p>
          </div>
          <button class="billing-modal-close" @click="closeRecurringModal">×</button>
        </div>

        <form class="billing-form" @submit.prevent="saveRecurringFee">
          <div class="billing-form-group">
            <label>Fee Name</label>
            <input v-model="recurringForm.name" type="text" placeholder="Enter fee name" required />
          </div>

          <div class="billing-form-row">
            <div class="billing-form-group">
              <label>Category</label>
              <select v-model="recurringForm.category" required>
                <option disabled value="">Select category</option>
                <option>Association Dues</option>
                <option>Utilities</option>
                <option>Maintenance</option>
                <option>Other</option>
              </select>
            </div>

            <div class="billing-form-group">
              <label>Amount (₱)</label>
              <input
                v-model.number="recurringForm.amount"
                type="number"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div class="billing-form-group">
            <label>Monthly Due Day</label>
            <input v-model.number="recurringForm.dueDay" type="number" min="1" max="31" required />
          </div>

          <div class="billing-modal-actions">
            <button type="button" class="billing-secondary-button" @click="closeRecurringModal">
              Cancel
            </button>
            <button type="submit" class="billing-primary-button">Save Recurring Fee</button>
          </div>
        </form>
      </div>
    </div>

    <!-- =====================================
         PAYMENT DETAILS / VERIFICATION MODAL
    ====================================== -->
    <div
      v-if="showPaymentModal && selectedPayment"
      class="billing-modal-overlay"
      @click.self="closePaymentModal"
    >
      <div class="billing-modal billing-payment-modal">
        <div class="billing-modal-header">
          <div>
            <p class="admin-page-eyebrow">PAYMENT DETAILS</p>
            <h2>Review Payment</h2>
            <p>Check the transaction details before taking action.</p>
          </div>
          <button class="billing-modal-close" @click="closePaymentModal">×</button>
        </div>

        <div class="billing-payment-details">
          <div class="billing-payment-total">
            <small>Submitted Amount</small>
            <strong>
              {{ formatCurrency(selectedPayment.amount) }}
            </strong>
          </div>

          <div class="billing-detail-row">
            <span>Payment ID</span>
            <strong>{{ selectedPayment.id }}</strong>
          </div>

          <div class="billing-detail-row">
            <span>Resident</span>
            <strong>{{ selectedPayment.resident }}</strong>
          </div>

          <div class="billing-detail-row">
            <span>Bill ID</span>
            <strong>{{ selectedPayment.billId }}</strong>
          </div>

          <div class="billing-detail-row">
            <span>Payment Method</span>
            <strong>{{ selectedPayment.method }}</strong>
          </div>

          <div class="billing-detail-row">
            <span>Reference Number</span>
            <strong>{{ selectedPayment.reference }}</strong>
          </div>

          <div class="billing-detail-row">
            <span>Payment Date</span>
            <strong>{{ formatDate(selectedPayment.date) }}</strong>
          </div>

          <div class="billing-detail-row">
            <span>Status</span>
            <span class="billing-status" :class="getStatusClass(selectedPayment.status)">
              {{ selectedPayment.status }}
            </span>
          </div>
        </div>

        <div v-if="selectedPayment.status === 'Pending'" class="billing-rejection-field">
          <label>Reason for rejection (if rejecting)</label>
          <textarea
            v-model="rejectionReason"
            rows="3"
            placeholder="Enter the reason for rejecting this payment..."
          ></textarea>
        </div>

        <div class="billing-modal-actions">
          <button class="billing-secondary-button" @click="closePaymentModal">Close</button>

          <template v-if="selectedPayment.status === 'Pending'">
            <button class="billing-reject-button" @click="rejectPayment">Reject Payment</button>
            <button class="billing-primary-button" @click="approvePayment">Approve Payment</button>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
