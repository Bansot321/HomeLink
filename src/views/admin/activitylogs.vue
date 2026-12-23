<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminActivityLogs } from '../../assets/script/admin/adminactivitylogs.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminactivitylogs.css'

const router = useRouter()

// SHARED ADMIN DASHBOARD
const {
  activePage,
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

// ACTIVITY LOGS
const {
  logs,
  searchQuery,
  selectedModule,
  selectedAction,
  selectedDate,
  selectedLog,
  showDetailsModal,
  showClearConfirmation,
  successMessage,
  modules,
  actions,
  filteredLogs,
  todayCount,
  uniqueAdmins,
  successfulCount,
  formatDate,
  formatTime,
  formatDateTime,
  viewLog,
  closeDetails,
  clearFilters,
  confirmClearLogs,
  clearLogs,
  cancelClearLogs,
  exportCSV,
} = useAdminActivityLogs()

// SIDEBAR SCROLL POSITION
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

onMounted(async () => {
  activePage.value = 'Activity Logs'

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

// NAVIGATION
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
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
function openLog(log) {
  viewLog(log)
}

function handleClearFilters() {
  clearFilters()
}
</script>

<template>
  <div class="admin-dashboard-page activity-logs-page">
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

        <button class="admin-sidebar-close" aria-label="Close sidebar" @click="showSidebar = false">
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
            aria-label="Open sidebar"
            @click="showSidebar = !showSidebar"
          >
            ☰
          </button>

          <div class="admin-breadcrumb">
            <span>HomeLink</span>
            <span>/</span>
            <strong>{{ activePage }}</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input v-model="searchQuery" type="search" placeholder="Search activity logs..." />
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

                  <div v-if="!notifications.length" class="activity-empty-notifications">
                    No notifications available.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <main class="admin-dashboard-content activity-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading activity-heading">
          <div>
            <p class="admin-page-eyebrow">SYSTEM MONITORING</p>
            <h1>Activity Logs</h1>
            <p class="admin-page-description">
              Monitor and review administrative actions across the HomeLink system.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-secondary-button" @click="exportCSV">
              <span>⇩</span>
              Export CSV
            </button>

            <button class="activity-clear-button" @click="showClearConfirmation = true">
              <span>⌫</span>
              Clear Logs
            </button>
          </div>
        </div>

        <!-- STATISTICS -->
        <section class="activity-statistics-grid">
          <div class="activity-stat-card">
            <div class="activity-stat-icon activity-icon-blue">
              <span>▤</span>
            </div>
            <div>
              <p>Total Activities</p>
              <h2>{{ logs.length }}</h2>
              <small>Recorded system activities</small>
            </div>
          </div>

          <div class="activity-stat-card">
            <div class="activity-stat-icon activity-icon-orange">
              <span>◷</span>
            </div>
            <div>
              <p>Today's Activities</p>
              <h2>{{ todayCount }}</h2>
              <small>Actions recorded today</small>
            </div>
          </div>

          <div class="activity-stat-card">
            <div class="activity-stat-icon activity-icon-green">
              <span>✓</span>
            </div>
            <div>
              <p>Successful Actions</p>
              <h2>{{ successfulCount }}</h2>
              <small>Successfully completed actions</small>
            </div>
          </div>

          <div class="activity-stat-card">
            <div class="activity-stat-icon activity-icon-purple">
              <span>♙</span>
            </div>
            <div>
              <p>Active Administrators</p>
              <h2>{{ uniqueAdmins }}</h2>
              <small>Administrators in activity records</small>
            </div>
          </div>
        </section>

        <!-- ACTIVITY LOG PANEL -->
        <section class="admin-panel activity-logs-panel">
          <div class="activity-panel-heading">
            <div>
              <h2>System Activity History</h2>
              <p>Review, search, and filter administrative activities.</p>
            </div>

            <div class="activity-record-count">{{ filteredLogs.length }} records found</div>
          </div>

          <!-- FILTERS -->
          <div class="activity-filters">
            <div class="activity-filter-search">
              <span>⌕</span>
              <input
                v-model="searchQuery"
                type="search"
                placeholder="Search by admin, action, description..."
              />
            </div>

            <select v-model="selectedModule">
              <option value="">All Modules</option>
              <option v-for="module in modules" :key="module" :value="module">
                {{ module }}
              </option>
            </select>

            <select v-model="selectedAction">
              <option value="">All Actions</option>
              <option v-for="action in actions" :key="action" :value="action">
                {{ action }}
              </option>
            </select>

            <select v-model="selectedDate">
              <option value="All Time">All Time</option>
              <option value="Today">Today</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
            </select>

            <button class="activity-reset-button" @click="handleClearFilters">Reset</button>
          </div>

          <!-- TABLE -->
          <div class="admin-table-wrapper activity-table-wrapper">
            <table class="admin-table activity-table">
              <thead>
                <tr>
                  <th>ADMINISTRATOR</th>
                  <th>ACTION</th>
                  <th>MODULE</th>
                  <th>DATE & TIME</th>
                  <th>IP ADDRESS</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="log in filteredLogs" :key="log.id">
                  <td>
                    <div class="admin-table-user">
                      <div class="admin-table-avatar">
                        {{ log.initials }}
                      </div>

                      <div>
                        <strong>{{ log.admin }}</strong>
                        <small>{{ log.role }}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div class="activity-action-cell">
                      <strong>{{ log.action }}</strong>
                      <small>{{ log.description }}</small>
                    </div>
                  </td>

                  <td>
                    <span class="activity-module-tag">
                      {{ log.module }}
                    </span>
                  </td>

                  <td>
                    <div class="activity-date-cell">
                      <strong>{{ formatDate(log.date) }}</strong>
                      <small>{{ formatTime(log.date) }}</small>
                    </div>
                  </td>

                  <td>
                    <span class="activity-ip-address">
                      {{ log.ipAddress }}
                    </span>
                  </td>

                  <td>
                    <span
                      class="activity-status"
                      :class="
                        String(log.status).toLowerCase() === 'successful'
                          ? 'activity-status-success'
                          : 'activity-status-failed'
                      "
                    >
                      <span></span>
                      {{ log.status }}
                    </span>
                  </td>

                  <td>
                    <button class="activity-view-button" @click="openLog(log)">View Details</button>
                  </td>
                </tr>

                <tr v-if="filteredLogs.length === 0">
                  <td colspan="7" class="admin-empty-state">
                    <div class="activity-empty-state">
                      <span>⌕</span>
                      <strong>No activity records found</strong>
                      <small> Try changing your search term or filters. </small>
                      <button @click="handleClearFilters">Clear Filters</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- TABLE FOOTER -->
          <div class="activity-table-footer">
            <span>
              Showing
              <strong>{{ filteredLogs.length }}</strong>
              of
              <strong>{{ logs.length }}</strong>
              activity records
            </span>

            <button class="activity-footer-export" @click="exportCSV">
              ⇩ Export displayed records
            </button>
          </div>
        </section>

        <!-- ACTIVITY GUIDANCE -->
        <section class="activity-information-panel">
          <div class="activity-information-icon">i</div>
          <div>
            <strong>About Activity Logs</strong>
            <p>
              This page provides a record of administrative activities such as account access,
              resident management, facility updates, reservations, billing, and other system
              operations. Use the filters to locate a particular activity and open its details for
              more information.
            </p>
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

    <!-- ACTIVITY DETAILS MODAL -->
    <div
      v-if="showDetailsModal && selectedLog"
      class="activity-modal-overlay"
      @click.self="closeDetails"
    >
      <div class="activity-modal activity-details-modal">
        <div class="activity-modal-header">
          <div>
            <p>ACTIVITY RECORD</p>
            <h2>Activity Details</h2>
          </div>

          <button class="activity-modal-close" aria-label="Close details" @click="closeDetails">
            ×
          </button>
        </div>

        <div class="activity-detail-admin">
          <div class="admin-table-avatar activity-detail-avatar">
            {{ selectedLog.initials }}
          </div>

          <div>
            <strong>{{ selectedLog.admin }}</strong>
            <small>{{ selectedLog.role }}</small>
          </div>

          <span
            class="activity-status"
            :class="
              String(selectedLog.status).toLowerCase() === 'successful'
                ? 'activity-status-success'
                : 'activity-status-failed'
            "
          >
            <span></span>
            {{ selectedLog.status }}
          </span>
        </div>

        <div class="activity-detail-grid">
          <div class="activity-detail-item">
            <small>ACTIVITY ID</small>
            <strong>{{ selectedLog.id }}</strong>
          </div>

          <div class="activity-detail-item">
            <small>MODULE</small>
            <strong>{{ selectedLog.module }}</strong>
          </div>

          <div class="activity-detail-item">
            <small>ACTION</small>
            <strong>{{ selectedLog.action }}</strong>
          </div>

          <div class="activity-detail-item">
            <small>IP ADDRESS</small>
            <strong>{{ selectedLog.ipAddress }}</strong>
          </div>

          <div class="activity-detail-item activity-detail-full">
            <small>DATE AND TIME</small>
            <strong>{{ formatDateTime(selectedLog.date) }}</strong>
          </div>

          <div class="activity-detail-item activity-detail-full">
            <small>DESCRIPTION</small>
            <p>{{ selectedLog.description }}</p>
          </div>
        </div>

        <div class="activity-modal-footer">
          <button class="admin-secondary-button" @click="closeDetails">Close</button>
        </div>
      </div>
    </div>

    <!-- CLEAR LOGS CONFIRMATION -->
    <div v-if="showClearConfirmation" class="activity-modal-overlay" @click.self="cancelClearLogs">
      <div class="activity-modal activity-confirm-modal">
        <div class="activity-confirm-icon">!</div>

        <h2>Clear Activity Logs?</h2>

        <p>Are you sure you want to clear all activity records? This action cannot be undone.</p>

        <div class="activity-confirm-actions">
          <button class="admin-secondary-button" @click="cancelClearLogs">Cancel</button>

          <button class="activity-confirm-delete" @click="confirmClearLogs">Yes, Clear Logs</button>
        </div>
      </div>
    </div>

    <!-- SUCCESS TOAST -->
    <Transition name="activity-toast">
      <div v-if="successMessage" class="admin-toast activity-toast">
        <span>✓</span>
        {{ successMessage }}
      </div>
    </Transition>
  </div>
</template>
