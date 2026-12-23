<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'

import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminReports } from '../../assets/script/admin/adminreports.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminreports.css'

const router = useRouter()

// ==========================================
// SHARED ADMIN DASHBOARD
// ==========================================

const {
  activePage,
  searchQuery,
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
// REPORTS
// ==========================================

const {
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
} = useAdminReports()

// ==========================================
// SIDEBAR POSITION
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

const handleSidebarScroll = () => scheduleSidebarUpdate()
const handleSidebarResize = () => scheduleSidebarUpdate(true)

// ==========================================
// NAVIGATION
// ==========================================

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

function getTransactionStatusClass(status) {
  return String(status || '')
    .toLowerCase()
    .replaceAll(' ', '-')
}
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
// ==========================================
// LIFECYCLE
// ==========================================

onMounted(async () => {
  selectPage('Reports & Analytics')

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
</script>

<template>
  <div class="admin-dashboard-page admin-reports-page">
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

        <button class="admin-sidebar-close" type="button" @click="showSidebar = false">×</button>
      </div>

      <div class="admin-sidebar-label">WORKSPACE</div>

      <nav class="admin-sidebar-navigation">
        <button
          v-for="item in navigation.flatMap((group) => group.items)"
          :key="item.label"
          type="button"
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
          <button type="button" @click="selectPage('Help & Support')">Get Help →</button>
        </div>

        <button class="admin-sidebar-resident" type="button" @click="goToResidentPortal">
          <span>⌂</span>
          Resident Portal
        </button>

        <div class="admin-sidebar-profile">
          <div class="admin-avatar">
            {{ admin?.initials || 'AD' }}
          </div>

          <div class="admin-sidebar-profile-info">
            <strong>{{ admin?.name || 'Administrator' }}</strong>
            <small>{{ admin?.role || 'Administrator' }}</small>
          </div>

          <button
            class="admin-sidebar-profile-menu-button"
            type="button"
            aria-label="Admin profile options"
            @click="toggleProfileMenu"
          >
            ⋯
          </button>

          <div v-if="showProfileMenu" class="admin-sidebar-profile-dropdown">
            <button @click="goToAccountSettings">⚙ Account Settings</button>

            <button type="button" @click="logout">⇥ Sign Out</button>
          </div>
        </div>
      </div>
    </aside>

    <!-- MAIN AREA -->

    <div class="admin-main-area">
      <!-- TOPBAR -->

      <header class="admin-topbar">
        <div class="admin-topbar-left">
          <button class="admin-mobile-menu" type="button" @click="showSidebar = !showSidebar">
            ☰
          </button>

          <div class="admin-breadcrumb">
            <span>HomeLink</span>
            <span>/</span>
            <strong>Reports & Analytics</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input v-model="searchQuery" type="search" placeholder="Search reports..." />
            <kbd>⌘ K</kbd>
          </div>

          <div class="admin-topbar-actions">
            <div class="admin-dropdown-container">
              <button
                class="admin-icon-button"
                :class="{ 'admin-icon-active': showNotifications }"
                type="button"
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
                    <small>{{ unreadCount }} unread notifications</small>
                  </div>

                  <button type="button" @click="markAllRead">Mark all read</button>
                </div>

                <div v-if="notifications?.length" class="admin-notification-list">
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
                </div>

                <p v-else class="reports-empty-notification">No notifications available.</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT -->

      <main class="admin-dashboard-content reports-content">
        <!-- HEADING -->

        <div class="admin-page-heading reports-heading">
          <div>
            <p class="admin-page-eyebrow">PERFORMANCE MONITORING</p>
            <h1>Reports & Analytics</h1>
            <p class="admin-page-description">
              Monitor community performance, review financial activity, and analyze management
              records.
            </p>
          </div>

          <div class="reports-heading-actions">
            <button type="button" class="reports-print-button" @click="printReport">
              <span>⎙</span>
              Print
            </button>

            <button type="button" class="reports-export-button" @click="exportReport">
              <span>↓</span>
              Export Report
            </button>
          </div>
        </div>

        <!-- REPORT FILTER -->

        <section class="reports-filter-panel">
          <div>
            <span class="reports-filter-icon">▦</span>

            <div>
              <strong>Report Period</strong>
              <small>Select a period to update the report data.</small>
            </div>
          </div>

          <select v-model="selectedPeriod">
            <option>This Month</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
            <option>Last Year</option>
          </select>
        </section>

        <!-- STATISTICS -->

        <section class="reports-statistics-grid">
          <div v-for="stat in statistics" :key="stat.label" class="reports-stat-card">
            <div class="reports-stat-top">
              <div class="reports-stat-icon" :class="stat.color">
                {{ stat.icon }}
              </div>

              <span class="reports-stat-period">
                {{ selectedPeriod }}
              </span>
            </div>

            <p>{{ stat.label }}</p>

            <h2>
              {{
                stat.label === 'Total Collections'
                  ? formatCurrency(stat.value)
                  : stat.label === 'Payment Completion'
                    ? stat.value + '%'
                    : formatNumber(stat.value)
              }}
            </h2>

            <small>{{ stat.description }}</small>
          </div>
        </section>

        <!-- COLLECTION CHART -->

        <section class="reports-main-grid">
          <div class="reports-panel reports-collection-panel">
            <div class="reports-panel-heading">
              <div>
                <h2>Collection Overview</h2>
                <p>Payment collections for {{ selectedPeriod.toLowerCase() }}</p>
              </div>

              <span class="reports-panel-icon">₱</span>
            </div>

            <div class="reports-collection-summary">
              <div>
                <h3>{{ formatCurrency(totalCollections) }}</h3>
                <span
                  class="reports-collection-change"
                  :class="{
                    positive: collectionChange >= 0,
                    negative: collectionChange < 0,
                  }"
                >
                  {{ collectionChange >= 0 ? '↗' : '↘' }}
                  {{ Math.abs(collectionChange).toFixed(1) }}%
                  <small>compared with previous period</small>
                </span>
              </div>

              <span class="reports-currency-label">PHP</span>
            </div>

            <div class="reports-collection-chart">
              <div class="reports-chart-y-axis">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>

              <div class="reports-chart-main">
                <div class="reports-chart-grid">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div class="reports-chart-bars">
                  <div
                    v-for="item in collectionChart"
                    :key="item.month"
                    class="reports-chart-column"
                  >
                    <div
                      class="reports-chart-bar"
                      :style="{ height: item.percentage + '%' }"
                      :title="item.month + ': ' + formatCurrency(item.amount)"
                    ></div>

                    <small>{{ item.month }}</small>
                  </div>
                </div>
              </div>
            </div>

            <div class="reports-chart-legend">
              <span></span>
              Total Collections
            </div>
          </div>

          <!-- RESERVATION REPORT -->

          <div class="reports-panel reports-reservation-panel">
            <div class="reports-panel-heading">
              <div>
                <h2>Reservation Summary</h2>
                <p>Facility booking status distribution</p>
              </div>

              <span class="reports-panel-icon">▣</span>
            </div>

            <div class="reports-reservation-total">
              <strong>{{ formatNumber(totalReservations) }}</strong>
              <span>Total Reservations</span>
            </div>

            <div class="reports-reservation-list">
              <div
                v-for="item in reservationChart"
                :key="item.label"
                class="reports-breakdown-item"
              >
                <div class="reports-breakdown-label">
                  <span :class="item.color"></span>
                  <p>{{ item.label }}</p>
                </div>

                <strong>{{ formatNumber(item.value) }}</strong>
              </div>
            </div>
          </div>
        </section>

        <!-- LOWER CHARTS -->

        <section class="reports-lower-grid">
          <!-- CONCERN CATEGORIES -->

          <div class="reports-panel">
            <div class="reports-panel-heading">
              <div>
                <h2>Concerns by Category</h2>
                <p>Distribution of resident concerns</p>
              </div>

              <span class="reports-panel-icon">⚑</span>
            </div>

            <div class="reports-category-chart">
              <div v-for="item in concernChart" :key="item.label" class="reports-category-row">
                <div class="reports-category-label">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.value }}</strong>
                </div>

                <div class="reports-progress-track">
                  <div
                    class="reports-progress-fill concern-fill"
                    :style="{ width: item.percentage + '%' }"
                  ></div>
                </div>
              </div>
            </div>

            <div class="reports-chart-note">
              {{ formatNumber(totalConcerns) }} total concerns recorded
            </div>
          </div>

          <!-- PAYMENT STATUS -->

          <div class="reports-panel">
            <div class="reports-panel-heading">
              <div>
                <h2>Payment Status</h2>
                <p>Payment record distribution</p>
              </div>

              <span class="reports-panel-icon">₱</span>
            </div>

            <div class="reports-payment-total">
              <strong>{{ formatNumber(totalPayments) }}</strong>
              <span>Total Payment Records</span>
            </div>

            <div class="reports-payment-chart">
              <div v-for="item in paymentChart" :key="item.label" class="reports-payment-row">
                <div class="reports-payment-row-heading">
                  <div class="reports-breakdown-label">
                    <span :class="item.color"></span>
                    <p>{{ item.label }}</p>
                  </div>

                  <strong>{{ formatNumber(item.value) }}</strong>
                </div>

                <div class="reports-progress-track">
                  <div
                    class="reports-progress-fill"
                    :class="item.color"
                    :style="{
                      width: totalPayments ? (item.value / totalPayments) * 100 + '%' : '0%',
                    }"
                  ></div>
                </div>
              </div>
            </div>

            <div class="reports-chart-note">
              {{ paymentCompletion }}% of payment records are paid
            </div>
          </div>
        </section>

        <!-- RECENT PAYMENT RECORDS -->

        <section class="reports-panel reports-transactions-panel">
          <div class="reports-panel-heading">
            <div>
              <h2>Recent Payment Records</h2>
              <p>Latest payment activity recorded in HomeLink</p>
            </div>

            <button type="button" class="reports-export-small" @click="exportReport">
              ↓ Export CSV
            </button>
          </div>

          <div class="reports-table-wrapper">
            <table class="reports-table">
              <thead>
                <tr>
                  <th>REFERENCE</th>
                  <th>RESIDENT</th>
                  <th>DESCRIPTION</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="transaction in recentTransactions" :key="transaction.id">
                  <td>
                    <strong class="reports-reference">
                      {{ transaction.id }}
                    </strong>
                  </td>

                  <td>{{ transaction.resident }}</td>
                  <td>{{ transaction.description }}</td>
                  <td>{{ transaction.date }}</td>

                  <td class="reports-amount">
                    {{ formatCurrency(transaction.amount) }}
                  </td>

                  <td>
                    <span
                      class="reports-payment-status"
                      :class="getTransactionStatusClass(transaction.status)"
                    >
                      {{ transaction.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="reports-table-footer">
            Showing {{ recentTransactions.length }} recent payment records
          </div>
        </section>

        <!-- REPORT NOTE -->

        <div class="reports-information">
          <span>ℹ</span>

          <div>
            <strong>About these reports</strong>
            <p>
              These reports currently use sample demonstration data. Figures are provided for
              frontend presentation and testing and are not connected to actual resident
              transactions.
            </p>
          </div>
        </div>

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
  </div>
</template>
