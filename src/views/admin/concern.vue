<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'

import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminConcerns } from '../../assets/script/admin/adminconcerns.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminconcern.css'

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
// CONCERNS MANAGEMENT
// ==========================================

const {
  concerns,
  activeFilter,
  searchQuery: concernSearchQuery,
  categoryFilter,
  priorityFilter,
  sortOrder,
  statusOptions,
  categories,
  pendingCount,
  inProgressCount,
  resolvedCount,
  rejectedCount,
  filteredConcerns,
  showDetailsModal,
  selectedConcern,
  responseMessage,
  responseError,
  successMessage,
  selectFilter,
  clearFilters,
  viewConcern,
  closeDetailsModal,
  updateStatus,
  addResponse,
  deleteConcern,
  formatDate,
  formatDateTime,
  closeMessage,
} = useAdminConcerns()

// ==========================================
// SIDEBAR POSITION
// Same behavior as Dashboard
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
// CONCERN HELPERS
// ==========================================

function getStatusClass(status) {
  return String(status || '')
    .toLowerCase()
    .replaceAll(' ', '-')
}
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
function getPriorityClass(priority) {
  return String(priority || '').toLowerCase()
}

function getCategoryIcon(category) {
  const icons = {
    Maintenance: '🛠️',
    Sanitation: '🧹',
    Community: '🏘️',
    Infrastructure: '🚧',
    Payments: '💳',
    Security: '🛡️',
    Utilities: '💧',
    General: '📋',
    Other: '📌',
  }

  return icons[category] || '📌'
}

function editSelectedStatus(event) {
  if (!selectedConcern.value) return

  updateStatus(selectedConcern.value, event.target.value)
}

function deleteSelectedConcern() {
  if (!selectedConcern.value) return

  deleteConcern(selectedConcern.value)
}

function openConcern(concern) {
  viewConcern(concern)
}

function resetConcernFilters() {
  clearFilters()
}

// ==========================================
// LIFECYCLE
// ==========================================

onMounted(async () => {
  selectPage('Concerns')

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
  <div class="admin-dashboard-page concerns-admin-page">
    <!-- ======================================
         MOBILE OVERLAY
    ======================================= -->

    <div v-if="showSidebar" class="admin-mobile-overlay" @click="showSidebar = false"></div>

    <!-- ======================================
         SIDEBAR
    ======================================= -->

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
          <span class="admin-nav-icon">
            {{ item.icon }}
          </span>

          <span class="admin-nav-label">
            {{ item.label }}
          </span>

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

    <!-- ======================================
         MAIN AREA
    ======================================= -->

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
            <strong>Concerns</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>

            <input v-model="searchQuery" type="search" placeholder="Search residents..." />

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
                    <small> {{ unreadCount }} unread notifications </small>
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

                <p v-else class="concerns-empty-notification">No notifications available.</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- ======================================
           CONCERNS PAGE CONTENT
      ======================================= -->

      <main class="admin-dashboard-content concerns-content">
        <!-- PAGE HEADING -->

        <div class="admin-page-heading concerns-heading">
          <div>
            <p class="admin-page-eyebrow">COMMUNITY MANAGEMENT</p>

            <h1>Resident Concerns</h1>

            <p class="admin-page-description">
              Review resident reports, track their progress, and provide appropriate responses.
            </p>
          </div>
        </div>

        <!-- STATISTICS -->

        <section class="concerns-stats-grid">
          <div class="concerns-stat-card">
            <div class="concerns-stat-top">
              <span>Total Concerns</span>
              <span class="concerns-stat-icon total-icon">📋</span>
            </div>

            <h2>{{ concerns.length }}</h2>

            <small>All submitted concerns</small>
          </div>

          <div class="concerns-stat-card">
            <div class="concerns-stat-top">
              <span>Pending</span>
              <span class="concerns-stat-icon pending-icon">⏳</span>
            </div>

            <h2>{{ pendingCount }}</h2>

            <small>Awaiting admin action</small>
          </div>

          <div class="concerns-stat-card">
            <div class="concerns-stat-top">
              <span>In Progress</span>
              <span class="concerns-stat-icon progress-icon">🔄</span>
            </div>

            <h2>{{ inProgressCount }}</h2>

            <small>Currently being handled</small>
          </div>

          <div class="concerns-stat-card">
            <div class="concerns-stat-top">
              <span>Resolved</span>
              <span class="concerns-stat-icon resolved-icon">✓</span>
            </div>

            <h2>{{ resolvedCount }}</h2>

            <small>Successfully addressed</small>
          </div>
        </section>

        <!-- CONCERNS RECORDS -->

        <section class="concerns-panel">
          <div class="concerns-panel-heading">
            <div>
              <h2>Concern Records</h2>
              <p>Review and manage submitted resident concerns.</p>
            </div>

            <span class="concerns-record-count"> {{ filteredConcerns.length }} record(s) </span>
          </div>

          <!-- STATUS FILTERS -->

          <div class="concerns-filter-tabs">
            <button
              type="button"
              :class="{ active: activeFilter === 'All' }"
              @click="selectFilter('All')"
            >
              All
              <span>{{ concerns.length }}</span>
            </button>

            <button
              v-for="status in statusOptions"
              :key="status"
              type="button"
              :class="{ active: activeFilter === status }"
              @click="selectFilter(status)"
            >
              {{ status }}

              <span>
                {{ concerns.filter((item) => item.status === status).length }}
              </span>
            </button>
          </div>

          <!-- SEARCH AND FILTERS -->

          <div class="concerns-toolbar">
            <div class="concerns-search">
              <span>⌕</span>

              <input
                v-model="concernSearchQuery"
                type="search"
                placeholder="Search by reference, resident, or subject..."
              />
            </div>

            <select v-model="categoryFilter">
              <option>All Categories</option>

              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>

            <select v-model="priorityFilter">
              <option>All Priorities</option>
              <option>Urgent</option>
              <option>High</option>
              <option>Normal</option>
              <option>Low</option>
            </select>

            <select v-model="sortOrder">
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            <button type="button" class="concerns-clear-button" @click="resetConcernFilters">
              Clear
            </button>
          </div>

          <!-- TABLE -->

          <div class="concerns-table-wrapper">
            <table class="concerns-table">
              <thead>
                <tr>
                  <th>CONCERN DETAILS</th>
                  <th>RESIDENT</th>
                  <th>CATEGORY</th>
                  <th>PRIORITY</th>
                  <th>DATE SUBMITTED</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="concern in filteredConcerns" :key="concern.id">
                  <td>
                    <div class="concerns-subject-cell">
                      <strong>{{ concern.subject }}</strong>
                      <span>{{ concern.id }}</span>
                    </div>
                  </td>

                  <td>
                    <div class="concerns-resident-cell">
                      <strong>{{ concern.residentName }}</strong>
                      <span>{{ concern.residentEmail }}</span>
                    </div>
                  </td>

                  <td>
                    <span class="concerns-category">
                      {{ getCategoryIcon(concern.category) }}
                      {{ concern.category }}
                    </span>
                  </td>

                  <td>
                    <span class="concerns-priority" :class="getPriorityClass(concern.priority)">
                      {{ concern.priority }}
                    </span>
                  </td>

                  <td class="concerns-date-cell">
                    {{ formatDate(concern.createdAt) }}
                  </td>

                  <td>
                    <span class="concerns-status" :class="getStatusClass(concern.status)">
                      {{ concern.status }}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      class="concerns-view-button"
                      @click="openConcern(concern)"
                    >
                      View Details
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredConcerns.length === 0">
                  <td colspan="7">
                    <div class="concerns-empty-state">
                      <span>📭</span>
                      <strong>No concerns found</strong>
                      <p>Try changing your search or filter selections.</p>

                      <button type="button" @click="resetConcernFilters">Clear Filters</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="concerns-panel-footer">
            <span> Showing {{ filteredConcerns.length }} of {{ concerns.length }} concerns </span>

            <span>{{ rejectedCount }} rejected</span>
          </div>
        </section>

        <!-- INFORMATION PANEL -->

        <section class="concerns-information">
          <div class="concerns-information-icon">ℹ</div>

          <div>
            <strong>Concern management reminder</strong>

            <p>
              Review each concern carefully, keep residents informed through admin responses, and
              update its status as the concern progresses.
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

    <!-- ======================================
         CONCERN DETAILS MODAL
    ======================================= -->

    <div
      v-if="showDetailsModal && selectedConcern"
      class="concerns-modal-backdrop"
      @click.self="closeDetailsModal"
    >
      <div class="concerns-details-modal">
        <div class="concerns-modal-header">
          <div>
            <span class="concerns-modal-eyebrow">
              CONCERN REFERENCE: {{ selectedConcern.id }}
            </span>

            <h2>Concern Details</h2>
          </div>

          <button type="button" class="concerns-modal-close" @click="closeDetailsModal">×</button>
        </div>

        <div class="concerns-modal-body">
          <!-- TITLE AND STATUS -->

          <div class="concerns-detail-title-row">
            <div>
              <h3>{{ selectedConcern.subject }}</h3>

              <p>
                Submitted on
                {{ formatDateTime(selectedConcern.createdAt) }}
              </p>
            </div>

            <span class="concerns-status" :class="getStatusClass(selectedConcern.status)">
              {{ selectedConcern.status }}
            </span>
          </div>

          <!-- RESIDENT DETAILS -->

          <div class="concerns-detail-grid">
            <div>
              <span>Resident Name</span>
              <strong>{{ selectedConcern.residentName }}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{{ selectedConcern.residentEmail }}</strong>
            </div>

            <div>
              <span>Category</span>
              <strong>{{ selectedConcern.category }}</strong>
            </div>

            <div>
              <span>Priority</span>

              <strong class="concerns-priority" :class="getPriorityClass(selectedConcern.priority)">
                {{ selectedConcern.priority }}
              </strong>
            </div>
          </div>

          <!-- DESCRIPTION -->

          <div class="concerns-description-section">
            <h4>Concern Description</h4>
            <p>{{ selectedConcern.description }}</p>
          </div>

          <!-- STATUS UPDATE -->

          <div class="concerns-status-editor">
            <label for="concern-status-select"> Update Concern Status </label>

            <select
              id="concern-status-select"
              :value="selectedConcern.status"
              @change="editSelectedStatus"
            >
              <option v-for="status in statusOptions" :key="status" :value="status">
                {{ status }}
              </option>
            </select>
          </div>

          <!-- RESPONSE HISTORY -->

          <div class="concerns-response-section">
            <div class="concerns-response-heading">
              <h4>Response History</h4>

              <span> {{ selectedConcern.responses?.length || 0 }} response(s) </span>
            </div>

            <div v-if="selectedConcern.responses?.length" class="concerns-response-list">
              <div
                v-for="response in selectedConcern.responses"
                :key="response.id"
                class="concerns-response-item"
              >
                <div class="concerns-response-avatar">A</div>

                <div class="concerns-response-content">
                  <div class="concerns-response-meta">
                    <strong>{{ response.author }}</strong>

                    <span>
                      {{ formatDateTime(response.createdAt) }}
                    </span>
                  </div>

                  <p>{{ response.message }}</p>
                </div>
              </div>
            </div>

            <div v-else class="concerns-no-responses">No admin responses have been added yet.</div>
          </div>

          <!-- ADD RESPONSE -->

          <div class="concerns-add-response">
            <label for="concern-response"> Write an Admin Response </label>

            <textarea
              id="concern-response"
              v-model="responseMessage"
              rows="4"
              placeholder="Write a response to the resident..."
            ></textarea>

            <p v-if="responseError" class="concerns-form-error">
              {{ responseError }}
            </p>

            <button type="button" class="concerns-submit-response" @click="addResponse">
              Send Response
            </button>
          </div>
        </div>

        <div class="concerns-modal-footer">
          <button type="button" class="concerns-delete-button" @click="deleteSelectedConcern">
            Delete Concern
          </button>

          <button type="button" class="concerns-done-button" @click="closeDetailsModal">
            Done
          </button>
        </div>
      </div>
    </div>

    <!-- ======================================
         SUCCESS TOAST
    ======================================= -->

    <transition name="concerns-toast">
      <div v-if="successMessage" class="concerns-toast">
        <span>✓</span>
        {{ successMessage }}

        <button type="button" @click="closeMessage">×</button>
      </div>
    </transition>
  </div>
</template>
