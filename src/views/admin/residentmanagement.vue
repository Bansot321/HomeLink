<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useResidentManagement } from '../../assets/script/admin/residentmanagement.js'
import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/residentmanagement.css'

const router = useRouter()

const {
  searchQuery,
  selectedStatus,
  statistics,
  filteredResidents,
  selectedResident,
  showDetailsModal,
  pendingAction,
  successMessage,
  viewResident,
  closeDetails,
  requestAction,
  cancelAction,
  confirmAction,
  closeMessage,
} = useResidentManagement()

const admin = {
  name: 'Juan Dela Cruz',
  role: 'Super Administrator',
  initials: 'JD',
}

const navigation = [
  { label: 'Dashboard', icon: '▦', count: '' },
  { label: 'Residents', icon: '♙', count: '' },
  { label: 'Facilities', icon: '⌂', count: '' },
  { label: 'Reservations', icon: '▣', count: '' },
  { label: 'Billing & Payments', icon: '₱', count: '' },
  { label: 'Announcements', icon: '▤', count: '' },
  { label: 'Concerns', icon: '⚑', count: '' },
  { label: 'Reports & Analytics', icon: '▥' },
  { label: 'Admin Accounts', icon: '♧' },
  { label: 'Activity Logs', icon: '◷' },
  { label: 'Settings', icon: '⚙' },
]

const notifications = ref([
  {
    id: 1,
    title: 'New resident registration',
    message: 'Pedro Reyes is waiting for account verification.',
    time: '30 minutes ago',
    unread: true,
  },
  {
    id: 2,
    title: 'New resident registration',
    message: 'Carlos Mendoza submitted an application.',
    time: '1 hour ago',
    unread: true,
  },
  {
    id: 3,
    title: 'Account update',
    message: 'A resident updated their contact information.',
    time: '3 hours ago',
    unread: false,
  },
])

const unreadCount = computed(() => notifications.value.filter((item) => item.unread).length)

const showProfileMenu = ref(false)
const showNotifications = ref(false)
const showSidebar = ref(false)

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

function toggleNotifications() {
  showNotifications.value = !showNotifications.value
  showProfileMenu.value = false
}

function toggleProfileMenu() {
  showProfileMenu.value = !showProfileMenu.value
  showNotifications.value = false
}
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
function markAllRead() {
  notifications.value.forEach((item) => {
    item.unread = false
  })
}

function logout() {
  router.push('/admin/login')
}

function goToResidentPortal() {
  router.push('/')
}

// Sidebar scroll positioning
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
  <div class="admin-dashboard-page resident-management-page">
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
          v-for="item in navigation"
          :key="item.label"
          class="admin-nav-item"
          :class="{ active: item.label === 'Residents' }"
          @click="navigatePage(item.label)"
        >
          <span class="admin-nav-icon">{{ item.icon }}</span>
          <span class="admin-nav-label">{{ item.label }}</span>

          <span v-if="item.count" class="admin-nav-count">
            {{ item.count }}
          </span>

          <span v-if="item.label === 'Residents'" class="admin-nav-active-indicator"></span>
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
          <div class="admin-avatar">{{ admin.initials }}</div>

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
            <strong>Residents</strong>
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
      <main class="admin-dashboard-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading resident-page-heading">
          <div>
            <p class="admin-page-eyebrow">COMMUNITY MANAGEMENT</p>
            <h1>Resident Management</h1>
            <p class="admin-page-description">
              Manage resident accounts, review registrations, and monitor verification status.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-secondary-button" @click="resetFilters">↻ Reset Filters</button>
          </div>
        </div>

        <!-- STATISTICS -->
        <section class="admin-statistics-grid resident-statistics-grid">
          <div v-for="stat in statistics" :key="stat.label" class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon" :class="stat.color">
                {{ stat.icon }}
              </div>
            </div>

            <p class="admin-stat-label">{{ stat.label }}</p>
            <h2>{{ stat.value }}</h2>
            <small>{{ stat.description }}</small>
          </div>
        </section>

        <!-- RESIDENT TABLE PANEL -->
        <section class="admin-panel resident-list-panel">
          <div class="admin-panel-heading resident-list-heading">
            <div>
              <h2>All Residents</h2>
              <p>View and manage registered residents in your subdivision.</p>
            </div>

            <span class="resident-result-count">
              {{ filteredResidents.length }}
              {{ filteredResidents.length === 1 ? 'resident' : 'residents' }}
            </span>
          </div>

          <!-- FILTERS -->
          <div class="resident-toolbar">
            <div class="resident-search">
              <span>⌕</span>
              <input
                v-model="searchQuery"
                type="search"
                placeholder="Search name, email, ID, or address..."
              />
            </div>

            <div class="resident-filter">
              <label for="resident-status-filter">Account Status</label>
              <select id="resident-status-filter" v-model="selectedStatus">
                <option>All Statuses</option>
                <option>Verified</option>
                <option>Pending</option>
                <option>Rejected</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          <!-- TABLE -->
          <div class="admin-table-wrapper">
            <table class="admin-table resident-table">
              <thead>
                <tr>
                  <th>RESIDENT</th>
                  <th>RESIDENT ID</th>
                  <th>HOUSE / ADDRESS</th>
                  <th>REGISTRATION DATE</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="resident in filteredResidents" :key="resident.id">
                  <td>
                    <div class="admin-table-user">
                      <div class="admin-table-avatar">
                        {{ resident.initials }}
                      </div>
                      <div>
                        <strong>{{ resident.name }}</strong>
                        <small>{{ resident.email }}</small>
                      </div>
                    </div>
                  </td>

                  <td class="resident-id-cell">{{ resident.id }}</td>
                  <td>{{ resident.house }}</td>
                  <td>{{ resident.date }}</td>

                  <td>
                    <span class="admin-status" :class="resident.status.toLowerCase()">
                      {{ resident.status }}
                    </span>
                  </td>

                  <td>
                    <button class="admin-action-button" @click="viewResident(resident)">
                      View Details
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredResidents.length === 0">
                  <td colspan="6" class="admin-empty-state">
                    <div class="resident-empty-icon">⌕</div>
                    <strong>No residents found</strong>
                    <p>Try changing your search term or selected status.</p>
                    <button class="admin-text-button" @click="resetFilters">Clear filters</button>
                  </td>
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

    <!-- RESIDENT DETAILS MODAL -->
    <div
      v-if="showDetailsModal && selectedResident"
      class="resident-modal-overlay"
      @click.self="closeDetails"
    >
      <section
        class="resident-modal resident-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resident-details-title"
      >
        <div class="resident-modal-header">
          <div>
            <p class="admin-page-eyebrow">RESIDENT PROFILE</p>
            <h2 id="resident-details-title">Resident Details</h2>
          </div>
          <button class="resident-modal-close" aria-label="Close details" @click="closeDetails">
            ×
          </button>
        </div>

        <div class="resident-profile-summary">
          <div class="resident-large-avatar">
            {{ selectedResident.initials }}
          </div>
          <div>
            <h3>{{ selectedResident.name }}</h3>
            <p>{{ selectedResident.id }}</p>
            <span class="admin-status" :class="selectedResident.status.toLowerCase()">
              {{ selectedResident.status }}
            </span>
          </div>
        </div>

        <div class="resident-details-grid">
          <div>
            <small>Email Address</small>
            <strong>{{ selectedResident.email }}</strong>
          </div>
          <div>
            <small>Contact Number</small>
            <strong>{{ selectedResident.phone }}</strong>
          </div>
          <div>
            <small>House / Lot</small>
            <strong>{{ selectedResident.house }}</strong>
          </div>
          <div>
            <small>Resident Type</small>
            <strong>{{ selectedResident.type }}</strong>
          </div>
          <div>
            <small>Household Members</small>
            <strong>{{ selectedResident.occupants }} occupants</strong>
          </div>
          <div>
            <small>Registration Date</small>
            <strong>{{ selectedResident.date }}</strong>
          </div>
          <div class="resident-detail-full">
            <small>Complete Address</small>
            <strong>{{ selectedResident.address }}</strong>
          </div>
        </div>

        <div class="resident-modal-actions">
          <template v-if="selectedResident.status === 'Pending'">
            <button
              class="admin-secondary-button resident-reject-button"
              @click="requestAction(selectedResident, 'reject')"
            >
              Reject Registration
            </button>
            <button
              class="admin-primary-button"
              @click="requestAction(selectedResident, 'approve')"
            >
              ✓ Approve Resident
            </button>
          </template>

          <template v-else-if="selectedResident.status === 'Verified'">
            <button
              class="admin-secondary-button resident-deactivate-button"
              @click="requestAction(selectedResident, 'deactivate')"
            >
              Deactivate Account
            </button>
          </template>

          <template v-else-if="selectedResident.status === 'Inactive'">
            <button
              class="admin-primary-button"
              @click="requestAction(selectedResident, 'activate')"
            >
              Activate Account
            </button>
          </template>

          <button class="admin-secondary-button" @click="closeDetails">Close</button>
        </div>
      </section>
    </div>

    <!-- ACTION CONFIRMATION MODAL -->
    <div
      v-if="pendingAction"
      class="resident-modal-overlay resident-confirm-overlay"
      @click.self="cancelAction"
    >
      <section class="resident-modal resident-confirm-modal" role="dialog" aria-modal="true">
        <div class="resident-confirm-icon">
          {{
            pendingAction.action === 'approve' || pendingAction.action === 'activate' ? '✓' : '!'
          }}
        </div>

        <h2>
          {{
            pendingAction.action === 'approve'
              ? 'Approve Resident?'
              : pendingAction.action === 'reject'
                ? 'Reject Registration?'
                : pendingAction.action === 'deactivate'
                  ? 'Deactivate Account?'
                  : 'Activate Account?'
          }}
        </h2>

        <p>
          You are about to
          {{
            pendingAction.action === 'approve'
              ? 'approve the registration of'
              : pendingAction.action === 'reject'
                ? 'reject the registration of'
                : pendingAction.action === 'deactivate'
                  ? 'deactivate the account of'
                  : 'activate the account of'
          }}
          <strong>{{ pendingAction.resident.name }}</strong
          >. Do you want to continue?
        </p>

        <div class="resident-confirm-actions">
          <button class="admin-secondary-button" @click="cancelAction">Cancel</button>
          <button class="admin-primary-button" @click="confirmAction">Confirm</button>
        </div>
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
