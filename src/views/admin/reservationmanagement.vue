<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminReservation } from '../../assets/script/admin/adminreservation.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/reservationmanagement.css'
import announcement from '@/assets/script/announcement.js'

const router = useRouter()

// ==========================================
// SHARED ADMIN DASHBOARD
// ==========================================

const {
  activePage,
  showProfileMenu,
  showNotifications,
  showSidebar,
  admin,
  navigation,
  notifications,
  unreadCount,
  markAllRead,
  toggleNotifications,
  toggleProfileMenu,
  logout,
  goToResidentPortal,
  selectPage,
  reservationToUpdate,
} = useAdminDashboard()

activePage.value = 'Reservations'

// ==========================================
// RESERVATION MANAGEMENT
// ==========================================

const {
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
} = useAdminReservation()

// ==========================================
// SIDEBAR NAVIGATION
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
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
// ==========================================
// SIDEBAR SCROLL BEHAVIOR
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
</script>

<template>
  <div class="admin-dashboard-page reservation-management-page">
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

        <button class="admin-sidebar-close" @click="showSidebar = false">×</button>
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
          <button class="admin-mobile-menu" @click="showSidebar = !showSidebar">☰</button>

          <div class="admin-breadcrumb">
            <span>HomeLink</span>
            <span>/</span>
            <strong>Reservations</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input v-model="searchQuery" type="search" placeholder="Search reservations..." />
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
                    <small>{{ unreadCount }} unread notifications</small>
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <main class="admin-dashboard-content reservation-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading reservation-heading">
          <div>
            <p class="admin-page-eyebrow">MANAGEMENT / RESERVATIONS</p>

            <h1>Reservations Management</h1>

            <p class="admin-page-description">
              Review, manage, and monitor facility reservation requests submitted by residents.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-secondary-button" @click="router.push('/admin/facilities')">
              <span>⌂</span>
              Manage Facilities
            </button>
          </div>
        </div>

        <!-- STATISTICS -->
        <section class="admin-statistics-grid reservation-statistics">
          <div v-for="stat in statistics" :key="stat.label" class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon" :class="stat.color">
                {{ stat.icon }}
              </div>
            </div>

            <p class="admin-stat-label">
              {{ stat.label }}
            </p>

            <h2>{{ stat.value }}</h2>

            <small>{{ stat.description }}</small>
          </div>
        </section>

        <!-- RESERVATIONS PANEL -->
        <section class="admin-panel reservation-management-panel">
          <!-- PANEL HEADER -->
          <div class="admin-panel-heading reservation-panel-heading">
            <div>
              <h2>All Reservations</h2>
              <p>View and manage facility booking requests from residents.</p>
            </div>

            <span class="reservation-total-label"> {{ filteredReservations.length }} Results </span>
          </div>

          <!-- FILTERS -->
          <div class="reservation-filters">
            <div class="reservation-filter-search">
              <span>⌕</span>

              <input
                v-model="searchQuery"
                type="search"
                placeholder="Search ID, resident, or facility..."
              />
            </div>

            <div class="reservation-filter-select">
              <select v-model="selectedStatus">
                <option v-for="status in statusOptions" :key="status" :value="status">
                  {{ status }}
                </option>
              </select>
            </div>

            <div class="reservation-filter-select">
              <select v-model="selectedFacility">
                <option v-for="facility in facilityOptions" :key="facility" :value="facility">
                  {{ facility }}
                </option>
              </select>
            </div>

            <button class="reservation-clear-button" @click="clearFilters">↺ Clear</button>
          </div>

          <!-- TABLE -->
          <div class="admin-table-wrapper reservation-table-wrapper">
            <table class="admin-table reservation-table">
              <thead>
                <tr>
                  <th>RESIDENT</th>
                  <th>FACILITY</th>
                  <th>DATE & TIME</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="reservation in filteredReservations" :key="reservation.id">
                  <!-- RESIDENT -->
                  <td>
                    <div class="admin-table-user">
                      <div class="admin-table-avatar">
                        {{
                          reservation.resident
                            .split(' ')
                            .map((name) => name[0])
                            .slice(0, 2)
                            .join('')
                        }}
                      </div>

                      <div>
                        <strong>{{ reservation.resident }}</strong>
                        <small>{{ reservation.house }}</small>
                      </div>
                    </div>
                  </td>

                  <!-- FACILITY -->
                  <td>
                    <div class="reservation-facility-name">
                      <span>⌂</span>
                      {{ reservation.facility }}
                    </div>
                  </td>

                  <!-- DATE AND TIME -->
                  <td>
                    <div class="reservation-date-info">
                      <strong>{{ reservation.date }}</strong>
                      <small>{{ reservation.time }}</small>
                    </div>
                  </td>

                  <!-- STATUS -->
                  <td>
                    <span class="admin-status" :class="reservation.status.toLowerCase()">
                      {{ reservation.status }}
                    </span>
                  </td>

                  <!-- ACTIONS -->
                  <td>
                    <div class="reservation-row-actions">
                      <button
                        class="reservation-view-button"
                        title="View details"
                        @click="viewReservation(reservation)"
                      >
                        View
                      </button>

                      <button
                        v-if="reservation.status === 'Pending'"
                        class="reservation-approve-button"
                        title="Approve reservation"
                        @click="confirmAction(reservation, 'Approved')"
                      >
                        ✓
                      </button>

                      <button
                        v-if="reservation.status === 'Pending'"
                        class="reservation-reject-button"
                        title="Reject reservation"
                        @click="confirmAction(reservation, 'Rejected')"
                      >
                        ×
                      </button>

                      <button
                        v-if="reservation.status === 'Approved'"
                        class="reservation-complete-button"
                        title="Mark as completed"
                        @click="confirmAction(reservation, 'Completed')"
                      >
                        ✓
                      </button>

                      <button
                        v-if="reservation.status === 'Approved'"
                        class="reservation-cancel-button"
                        title="Cancel reservation"
                        @click="confirmAction(reservation, 'Cancelled')"
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>

                <!-- EMPTY STATE -->
                <tr v-if="filteredReservations.length === 0">
                  <td colspan="6">
                    <div class="reservation-empty-state">
                      <div>▣</div>
                      <strong>No reservations found</strong>
                      <p>Try changing your search or filter selections.</p>

                      <button @click="clearFilters">Clear Filters</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- TABLE FOOTER -->
          <div class="reservation-table-footer">
            <span>
              Showing {{ filteredReservations.length }} of {{ statistics[0].value }} reservations
            </span>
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

    <!-- RESERVATION DETAILS MODAL -->
    <div v-if="showDetailsModal" class="reservation-modal-backdrop" @click.self="closeDetails">
      <div class="reservation-modal reservation-details-modal">
        <div class="reservation-modal-header">
          <div>
            <p>RESERVATION DETAILS</p>
            <h2>Booking Information</h2>
          </div>

          <button class="reservation-modal-close" @click="closeDetails">×</button>
        </div>

        <div v-if="selectedReservation" class="reservation-modal-body">
          <div class="reservation-detail-status">
            <div>
              <small>Reservation ID</small>
              <strong>{{ selectedReservation.id }}</strong>
            </div>

            <span class="admin-status" :class="selectedReservation.status.toLowerCase()">
              {{ selectedReservation.status }}
            </span>
          </div>

          <div class="reservation-detail-section">
            <h3>Resident Information</h3>

            <div class="reservation-detail-grid">
              <div>
                <small>Resident Name</small>
                <strong>{{ selectedReservation.resident }}</strong>
              </div>

              <div>
                <small>Email Address</small>
                <strong>{{ selectedReservation.email }}</strong>
              </div>

              <div>
                <small>House / Address</small>
                <strong>{{ selectedReservation.house }}</strong>
              </div>

              <div>
                <small>Submitted Date</small>
                <strong>{{ selectedReservation.submitted }}</strong>
              </div>
            </div>
          </div>

          <div class="reservation-detail-section">
            <h3>Reservation Information</h3>

            <div class="reservation-detail-grid">
              <div>
                <small>Facility</small>
                <strong>{{ selectedReservation.facility }}</strong>
              </div>

              <div>
                <small>Reservation Date</small>
                <strong>{{ selectedReservation.date }}</strong>
              </div>

              <div>
                <small>Time Schedule</small>
                <strong>{{ selectedReservation.time }}</strong>
              </div>

              <div>
                <small>Purpose</small>
                <strong>{{ selectedReservation.purpose }}</strong>
              </div>
            </div>
          </div>

          <div class="reservation-detail-section">
            <h3>Additional Notes</h3>
            <p class="reservation-notes">
              {{ selectedReservation.notes || 'No additional notes provided.' }}
            </p>
          </div>
        </div>

        <div class="reservation-modal-footer">
          <button class="reservation-modal-secondary" @click="closeDetails">Close</button>

          <template v-if="selectedReservation?.status === 'Pending'">
            <button
              class="reservation-modal-danger"
              @click="(confirmAction(selectedReservation, 'Rejected'), closeDetails())"
            >
              Reject
            </button>

            <button
              class="reservation-modal-primary"
              @click="(confirmAction(selectedReservation, 'Approved'), closeDetails())"
            >
              Approve Request
            </button>
          </template>

          <button
            v-else-if="selectedReservation?.status === 'Approved'"
            class="reservation-modal-primary"
            @click="(confirmAction(selectedReservation, 'Completed'), closeDetails())"
          >
            Mark Completed
          </button>
        </div>
      </div>
    </div>

    <!-- CONFIRMATION MODAL -->
    <div v-if="showConfirmModal" class="reservation-modal-backdrop" @click.self="closeConfirmModal">
      <div class="reservation-modal reservation-confirm-modal">
        <div class="reservation-confirm-icon">
          <span v-if="pendingAction === 'Approved'">✓</span>
          <span v-else-if="pendingAction === 'Rejected'">!</span>
          <span v-else>?</span>
        </div>

        <h2>{{ actionDetails.title }}</h2>

        <p>{{ actionDetails.message }}</p>

        <div v-if="reservationToUpdate" class="reservation-confirm-info">
          <strong>{{ reservationToUpdate.id }}</strong>
          <span>{{ reservationToUpdate.resident }}</span>
          <span>{{ reservationToUpdate.facility }}</span>
        </div>

        <div class="reservation-confirm-actions">
          <button class="reservation-modal-secondary" @click="closeConfirmModal">Go Back</button>

          <button
            class="reservation-modal-primary"
            :class="{
              'confirm-danger': pendingAction === 'Rejected' || pendingAction === 'Cancelled',
            }"
            @click="executeAction"
          >
            {{ actionDetails.button }}
          </button>
        </div>
      </div>
    </div>

    <!-- SUCCESS TOAST -->
    <div v-if="successMessage" class="admin-toast">
      <span>✓</span>
      {{ successMessage }}

      <button @click="closeMessage">×</button>
    </div>
  </div>
</template>
