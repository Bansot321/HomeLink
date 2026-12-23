<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useFacilityManagement } from '../../assets/script/admin/adminfacility.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/facilitymanagement.css'
import announcement from '@/assets/script/announcement.js'

const router = useRouter()

// ==========================================
// ADMIN DASHBOARD SHARED DATA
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
} = useAdminDashboard()

activePage.value = 'Facilities'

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
// FACILITY MANAGEMENT
// ==========================================

const {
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
} = useFacilityManagement()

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
  <div class="admin-dashboard-page facility-management-page">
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
          <button @click="navigatePage('Help & Support')">Get Help →</button>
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
            <strong>Facilities</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search facilities or requests..."
            />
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
      <main class="admin-dashboard-content facility-management-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading">
          <div>
            <p class="admin-page-eyebrow">MANAGEMENT</p>
            <h1>Facilities Management</h1>
            <p class="admin-page-description">
              Manage community facilities, monitor availability, and review resident requests.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-secondary-button" @click="resetFilters">↻ Reset Filters</button>

            <button class="admin-primary-button" @click="openAddFacility">
              <span>＋</span>
              Add Facility
            </button>
          </div>
        </div>

        <!-- STATISTICS -->
        <section class="admin-statistics-grid facility-statistics-grid">
          <div v-for="(stat, index) in statistics" :key="stat.label" class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon" :class="stat.color">
                {{ stat.icon }}
              </div>

              <span v-if="index === 3 && stat.value > 0" class="admin-stat-trend warning">
                Needs attention
              </span>
            </div>

            <p class="admin-stat-label">{{ stat.label }}</p>
            <h2>{{ stat.value }}</h2>
            <small>{{ stat.description }}</small>
          </div>
        </section>

        <!-- FACILITIES SECTION -->
        <section class="admin-panel facility-list-panel">
          <div class="admin-panel-heading facility-section-heading">
            <div>
              <h2>Community Facilities</h2>
              <p>Manage your subdivision's registered facilities.</p>
            </div>

            <div class="facility-filter">
              <select v-model="selectedFacilityStatus">
                <option>All Statuses</option>
                <option>Available</option>
                <option>Unavailable</option>
              </select>
            </div>
          </div>

          <div class="facility-card-grid">
            <article
              v-for="facility in filteredFacilities"
              :key="facility.id"
              class="facility-admin-card"
            >
              <div class="facility-admin-card-top">
                <div class="facility-admin-icon" :class="facility.type">
                  <span v-if="facility.type === 'basketball'">◉</span>
                  <span v-else-if="facility.type === 'chairs'">♜</span>
                  <span v-else>⌂</span>
                </div>

                <span class="facility-availability" :class="facility.status.toLowerCase()">
                  <span></span>
                  {{ facility.status }}
                </span>
              </div>

              <div class="facility-admin-card-details">
                <h3>{{ facility.name }}</h3>
                <p>{{ facility.description }}</p>

                <div class="facility-location">
                  <span>⌖</span>
                  {{ facility.location }}
                </div>
              </div>

              <div class="facility-admin-card-footer">
                <div>
                  <strong>{{ facility.totalRequests }}</strong>
                  <small>Total Requests</small>
                </div>

                <button class="admin-text-button" @click="viewFacility(facility)">
                  View Details →
                </button>
              </div>
            </article>

            <div v-if="filteredFacilities.length === 0" class="facility-empty-state">
              <span>⌕</span>
              <strong>No facilities found</strong>
              <p>Try changing your search or status filter.</p>
              <button class="admin-text-button" @click="resetFilters">Clear Filters</button>
            </div>
          </div>
        </section>

        <!-- REQUESTS SECTION -->
        <section class="admin-panel facility-requests-panel">
          <div class="admin-panel-heading facility-section-heading">
            <div>
              <h2>Facility Requests</h2>
              <p>Review and manage requests submitted by residents.</p>
            </div>

            <select v-model="selectedRequestStatus">
              <option>All Requests</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
              <option>Completed</option>
            </select>
          </div>

          <div class="facility-request-table-wrapper">
            <table class="admin-table facility-request-table">
              <thead>
                <tr>
                  <th>RESIDENT</th>
                  <th>FACILITY</th>
                  <th>DATE</th>
                  <th>TIME</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="request in filteredRequests" :key="request.id">
                  <td>
                    <div class="facility-request-resident">
                      <div class="facility-request-avatar">
                        {{
                          request.resident === 'Resident Account'
                            ? 'RA'
                            : request.resident.slice(0, 2).toUpperCase()
                        }}
                      </div>
                      <strong>{{ request.resident }}</strong>
                    </div>
                  </td>

                  <td>
                    <div class="facility-request-name">
                      <strong>{{ request.facility }}</strong>
                      <small>Request #{{ request.id }}</small>
                    </div>
                  </td>

                  <td>{{ request.date }}</td>
                  <td>{{ request.time }}</td>

                  <td>
                    <span class="admin-status" :class="request.status.toLowerCase()">
                      {{ request.status }}
                    </span>
                  </td>

                  <td>
                    <button class="admin-text-button" @click="viewRequest(request)">
                      View Details
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredRequests.length === 0">
                  <td colspan="6" class="admin-empty-state">No facility requests found.</td>
                </tr>
              </tbody>
            </table>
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

    <!-- FACILITY DETAILS MODAL -->
    <div
      v-if="showFacilityModal && selectedFacility"
      class="facility-modal-backdrop"
      @click.self="closeFacilityModal"
    >
      <section class="facility-management-modal">
        <div class="facility-modal-header">
          <div>
            <p>FACILITY INFORMATION</p>
            <h2>{{ selectedFacility.name }}</h2>
          </div>

          <button class="facility-modal-close" aria-label="Close" @click="closeFacilityModal">
            ×
          </button>
        </div>

        <div class="facility-modal-body">
          <div class="facility-modal-information">
            <span>DESCRIPTION</span>
            <p>{{ selectedFacility.description }}</p>
          </div>

          <div class="facility-modal-information">
            <span>LOCATION</span>
            <p>{{ selectedFacility.location }}</p>
          </div>

          <div class="facility-modal-information">
            <span>AVAILABILITY</span>
            <span class="facility-availability" :class="selectedFacility.status.toLowerCase()">
              <span></span>
              {{ selectedFacility.status }}
            </span>
          </div>

          <div class="facility-modal-information">
            <span>TOTAL REQUESTS</span>
            <p>{{ selectedFacility.totalRequests }}</p>
          </div>
        </div>

        <div class="facility-modal-footer">
          <button class="admin-secondary-button" @click="closeFacilityModal">Close</button>

          <button class="admin-primary-button" @click="requestFacilityStatus(selectedFacility)">
            {{ selectedFacility.status === 'Available' ? 'Mark Unavailable' : 'Mark Available' }}
          </button>
        </div>
      </section>
    </div>

    <!-- FACILITY STATUS CONFIRMATION -->
    <div
      v-if="showFacilityConfirmation && facilityToUpdate"
      class="facility-modal-backdrop"
      @click.self="cancelFacilityStatus"
    >
      <section class="facility-confirmation-modal">
        <div class="facility-confirmation-icon">!</div>
        <h2>Change Facility Availability?</h2>

        <p>
          Are you sure you want to mark
          <strong>{{ facilityToUpdate.name }}</strong>
          as
          <strong>
            {{ facilityToUpdate.status === 'Available' ? 'Unavailable' : 'Available' }} </strong
          >?
        </p>

        <div class="facility-confirmation-actions">
          <button class="admin-secondary-button" @click="cancelFacilityStatus">Cancel</button>

          <button class="admin-primary-button" @click="confirmFacilityStatus">Confirm</button>
        </div>
      </section>
    </div>

    <!-- REQUEST DETAILS MODAL -->
    <div
      v-if="showRequestModal && selectedRequest"
      class="facility-modal-backdrop"
      @click.self="closeRequestModal"
    >
      <section class="facility-management-modal">
        <div class="facility-modal-header">
          <div>
            <p>RESIDENT REQUEST #{{ selectedRequest.id }}</p>
            <h2>Request Details</h2>
          </div>

          <button class="facility-modal-close" aria-label="Close" @click="closeRequestModal">
            ×
          </button>
        </div>

        <div class="facility-modal-body">
          <div class="facility-modal-information">
            <span>RESIDENT</span>
            <p>{{ selectedRequest.resident }}</p>
          </div>

          <div class="facility-modal-information">
            <span>FACILITY</span>
            <p>{{ selectedRequest.facility }}</p>
          </div>

          <div class="facility-modal-information">
            <span>DATE</span>
            <p>{{ selectedRequest.date }}</p>
          </div>

          <div class="facility-modal-information">
            <span>TIME</span>
            <p>{{ selectedRequest.time }}</p>
          </div>

          <div class="facility-modal-information">
            <span>PURPOSE</span>
            <p>{{ selectedRequest.purpose || 'No purpose provided.' }}</p>
          </div>

          <div class="facility-modal-information">
            <span>REQUEST STATUS</span>
            <span class="admin-status" :class="selectedRequest.status.toLowerCase()">
              {{ selectedRequest.status }}
            </span>
          </div>
        </div>

        <div
          v-if="selectedRequest.status === 'Pending'"
          class="facility-modal-footer facility-request-actions"
        >
          <button class="facility-reject-button" @click="requestAction(selectedRequest, 'reject')">
            Reject Request
          </button>

          <button class="admin-primary-button" @click="requestAction(selectedRequest, 'approve')">
            Approve Request
          </button>
        </div>

        <div v-else-if="selectedRequest.status === 'Approved'" class="facility-modal-footer">
          <button class="admin-secondary-button" @click="closeRequestModal">Close</button>

          <button class="admin-primary-button" @click="requestAction(selectedRequest, 'complete')">
            Mark Completed
          </button>
        </div>

        <div v-else class="facility-modal-footer">
          <button class="admin-secondary-button" @click="closeRequestModal">Close</button>
        </div>
      </section>
    </div>

    <!-- REQUEST ACTION CONFIRMATION -->
    <div
      v-if="showRequestConfirmation && requestToUpdate"
      class="facility-modal-backdrop"
      @click.self="cancelRequestAction"
    >
      <section class="facility-confirmation-modal">
        <div class="facility-confirmation-icon">!</div>

        <h2>
          {{
            pendingAction === 'approve'
              ? 'Approve Request?'
              : pendingAction === 'reject'
                ? 'Reject Request?'
                : 'Complete Request?'
          }}
        </h2>

        <p>
          Are you sure you want to
          <strong>{{ pendingAction }}</strong>
          the request for
          <strong>{{ requestToUpdate.facility }}</strong
          >?
        </p>

        <div class="facility-confirmation-actions">
          <button class="admin-secondary-button" @click="cancelRequestAction">Cancel</button>

          <button class="admin-primary-button" @click="confirmRequestAction">Confirm</button>
        </div>
      </section>
    </div>

    <!-- ADD FACILITY MODAL -->
    <div v-if="showAddFacilityModal" class="facility-modal-backdrop" @click.self="closeAddFacility">
      <section class="facility-management-modal">
        <div class="facility-modal-header">
          <div>
            <p>FACILITY MANAGEMENT</p>
            <h2>Add New Facility</h2>
          </div>

          <button class="facility-modal-close" aria-label="Close" @click="closeAddFacility">
            ×
          </button>
        </div>

        <form class="facility-add-form" @submit.prevent="addFacility">
          <div class="facility-form-group">
            <label for="facilityName">Facility Name</label>
            <input
              id="facilityName"
              v-model="newFacility.name"
              type="text"
              placeholder="Enter facility name"
              required
            />
          </div>

          <div class="facility-form-group">
            <label for="facilityDescription">Description</label>
            <textarea
              id="facilityDescription"
              v-model="newFacility.description"
              rows="3"
              placeholder="Describe the facility"
              required
            ></textarea>
          </div>

          <div class="facility-form-group">
            <label for="facilityLocation">Location</label>
            <input
              id="facilityLocation"
              v-model="newFacility.location"
              type="text"
              placeholder="Enter facility location"
              required
            />
          </div>

          <div class="facility-modal-footer">
            <button type="button" class="admin-secondary-button" @click="closeAddFacility">
              Cancel
            </button>

            <button type="submit" class="admin-primary-button">Add Facility</button>
          </div>
        </form>
      </section>
    </div>

    <!-- SUCCESS MESSAGE -->
    <div v-if="successMessage" class="admin-toast">
      <span>✓</span>
      {{ successMessage }}
      <button @click="closeMessage">×</button>
    </div>
  </div>
</template>
