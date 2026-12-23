<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'

import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminAccounts } from '../../assets/script/admin/adminaccounts.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminaccounts.css'

const router = useRouter()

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

const {
  searchQuery: accountsSearchQuery,
  selectedRole,
  selectedStatus,
  showModal,
  showDeleteModal,
  isEditing,
  accountToDelete,
  form,
  successMessage,
  errorMessage,
  totalAccounts,
  activeAccounts,
  inactiveAccounts,
  administratorCount,
  filteredAccounts,
  openAddModal,
  openEditModal,
  closeModal,
  saveAccount,
  toggleAccountStatus,
  confirmDelete,
  closeDeleteModal,
  deleteAccount,
  clearFilters,
} = useAdminAccounts()

const sidebarElement = ref(null)

let sidebarNaturalTop = 0
let sidebarShift = 0
let sidebarResizeObserver = null
let sidebarAnimationFrame = null
let shouldRemeasure = false

const navigationRoutes = {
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
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
function navigatePage(label) {
  showSidebar.value = false

  const route = navigationRoutes[label]

  if (route) {
    router.push(route)
  } else {
    selectPage(label)
  }
}

function updateSidebarPosition(remeasure = false) {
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

function scheduleSidebarUpdate(remeasure = false) {
  shouldRemeasure ||= remeasure

  if (sidebarAnimationFrame !== null) return

  sidebarAnimationFrame = requestAnimationFrame(() => {
    sidebarAnimationFrame = null

    const needsRemeasure = shouldRemeasure
    shouldRemeasure = false

    updateSidebarPosition(needsRemeasure)
  })
}

function handleSidebarScroll() {
  scheduleSidebarUpdate()
}

function handleSidebarResize() {
  scheduleSidebarUpdate(true)
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function formatDate(value) {
  if (!value) return '—'
  if (value === 'Never logged in') return value

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function handleEscape(event) {
  if (event.key === 'Escape') {
    closeModal()
    closeDeleteModal()
    showProfileMenu.value = false
    showNotifications.value = false
    showSidebar.value = false
  }
}

onMounted(async () => {
  activePage.value = 'Admin Accounts'

  await nextTick()

  updateSidebarPosition(true)

  window.addEventListener('scroll', handleSidebarScroll, {
    passive: true,
  })

  window.addEventListener('resize', handleSidebarResize)
  window.addEventListener('keydown', handleEscape)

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
  window.removeEventListener('keydown', handleEscape)

  sidebarResizeObserver?.disconnect()

  if (sidebarAnimationFrame !== null) {
    cancelAnimationFrame(sidebarAnimationFrame)
  }
})
</script>

<template>
  <div class="admin-dashboard-page admin-accounts-page">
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
          type="button"
          class="admin-sidebar-close"
          aria-label="Close sidebar"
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
          type="button"
          class="admin-nav-item"
          :class="{ active: item.label === 'Admin Accounts' }"
          @click="navigatePage(item.label)"
        >
          <span class="admin-nav-icon">{{ item.icon }}</span>
          <span class="admin-nav-label">{{ item.label }}</span>

          <span v-if="item.count" class="admin-nav-count">
            {{ item.count }}
          </span>

          <span v-if="item.label === 'Admin Accounts'" class="admin-nav-active-indicator"></span>
        </button>
      </nav>

      <div class="admin-sidebar-bottom">
        <div class="admin-sidebar-help">
          <div class="admin-help-icon">?</div>
          <strong>Need assistance?</strong>
          <p>Contact the HomeLink system support team.</p>
          <button type="button" @click="selectPage('Help & Support')">Get Help →</button>
        </div>

        <button type="button" class="admin-sidebar-resident" @click="goToResidentPortal">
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
            type="button"
            class="admin-sidebar-profile-menu-button"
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
          <button
            type="button"
            class="admin-mobile-menu"
            aria-label="Open sidebar"
            @click="showSidebar = !showSidebar"
          >
            ☰
          </button>

          <div class="admin-breadcrumb">
            <span>HomeLink</span>
            <span>/</span>
            <strong>Admin Accounts</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input
              v-model="accountsSearchQuery"
              type="search"
              placeholder="Search admin accounts..."
            />
          </div>

          <div class="admin-topbar-actions">
            <div class="admin-dropdown-container">
              <button
                type="button"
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

                  <button type="button" @click="markAllRead">Mark all read</button>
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

                  <p v-if="!notifications.length" class="accounts-no-notifications">
                    No notifications available.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <main class="admin-dashboard-content admin-accounts-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading accounts-page-heading">
          <div>
            <p class="admin-page-eyebrow">SYSTEM MANAGEMENT</p>
            <h1>Admin Accounts</h1>
            <p class="admin-page-description">Manage system administrators and staff accounts.</p>
          </div>

          <div class="admin-heading-actions">
            <button type="button" class="admin-primary-button" @click="openAddModal">
              <span>＋</span>
              Add Admin Account
            </button>
          </div>
        </div>

        <!-- ACCOUNT STATISTICS -->
        <section class="admin-statistics-grid accounts-statistics-grid">
          <article class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon blue">♙</div>
            </div>
            <p class="admin-stat-label">Total Accounts</p>
            <h2>{{ totalAccounts }}</h2>
            <small>All registered admin accounts</small>
          </article>

          <article class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon green">✓</div>
            </div>
            <p class="admin-stat-label">Active Accounts</p>
            <h2>{{ activeAccounts }}</h2>
            <small>Currently active accounts</small>
          </article>

          <article class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon orange">◷</div>
            </div>
            <p class="admin-stat-label">Inactive Accounts</p>
            <h2>{{ inactiveAccounts }}</h2>
            <small>Deactivated accounts</small>
          </article>

          <article class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon red">♧</div>
            </div>
            <p class="admin-stat-label">Administrators</p>
            <h2>{{ administratorCount }}</h2>
            <small>Administrator-level accounts</small>
          </article>
        </section>

        <!-- ACCOUNTS TABLE PANEL -->
        <section class="admin-panel accounts-table-panel">
          <div class="admin-panel-heading accounts-panel-heading">
            <div>
              <h2>System Users</h2>
              <p>View and manage all administrator and staff accounts.</p>
            </div>

            <span class="accounts-record-count"> {{ filteredAccounts.length }} records </span>
          </div>

          <!-- FILTERS -->
          <div class="accounts-filter-bar">
            <div class="accounts-filter-group">
              <label for="accounts-role-filter">Role</label>
              <select id="accounts-role-filter" v-model="selectedRole">
                <option>All Roles</option>
                <option>Super Administrator</option>
                <option>Administrator</option>
                <option>Staff</option>
              </select>
            </div>

            <div class="accounts-filter-group">
              <label for="accounts-status-filter">Status</label>
              <select id="accounts-status-filter" v-model="selectedStatus">
                <option>All Statuses</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <button
              type="button"
              class="admin-secondary-button accounts-clear-button"
              @click="clearFilters"
            >
              Clear Filters
            </button>
          </div>

          <!-- TABLE -->
          <div class="admin-table-wrapper">
            <table class="admin-table accounts-table">
              <thead>
                <tr>
                  <th>ADMINISTRATOR</th>
                  <th>ROLE</th>
                  <th>DEPARTMENT</th>
                  <th>DATE CREATED</th>
                  <th>LAST LOGIN</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="account in filteredAccounts" :key="account.id">
                  <td>
                    <div class="admin-table-user accounts-user">
                      <div class="admin-table-avatar">
                        {{ getInitials(account.name) }}
                      </div>

                      <div>
                        <strong>{{ account.name }}</strong>
                        <small>{{ account.email }}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span
                      class="accounts-role"
                      :class="{
                        'accounts-role-super': account.role === 'Super Administrator',
                        'accounts-role-admin': account.role === 'Administrator',
                        'accounts-role-staff': account.role === 'Staff',
                      }"
                    >
                      {{ account.role }}
                    </span>
                  </td>

                  <td>{{ account.department }}</td>
                  <td>{{ formatDate(account.createdAt) }}</td>
                  <td>{{ account.lastLogin }}</td>

                  <td>
                    <span
                      class="accounts-status"
                      :class="account.status === 'Active' ? 'is-active' : 'is-inactive'"
                    >
                      <span></span>
                      {{ account.status }}
                    </span>
                  </td>

                  <td>
                    <div class="accounts-actions">
                      <button
                        type="button"
                        class="accounts-action-edit"
                        title="Edit account"
                        @click="openEditModal(account)"
                      >
                        ✎
                      </button>

                      <button
                        type="button"
                        class="accounts-action-toggle"
                        :title="
                          account.status === 'Active' ? 'Deactivate account' : 'Activate account'
                        "
                        @click="toggleAccountStatus(account)"
                      >
                        {{ account.status === 'Active' ? '⊘' : '✓' }}
                      </button>

                      <button
                        type="button"
                        class="accounts-action-delete"
                        title="Delete account"
                        @click="confirmDelete(account)"
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="filteredAccounts.length === 0">
                  <td colspan="7" class="accounts-empty-state">
                    <div class="accounts-empty-icon">⌕</div>
                    <strong>No admin accounts found</strong>
                    <p>Try changing your search or filter settings.</p>
                    <button type="button" @click="clearFilters">Clear Filters</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- FRONTEND DATA NOTICE -->
        <div class="accounts-demo-notice">
          <span>ⓘ</span>
          <p>
            Account information is currently stored in this browser for frontend demonstration
            purposes. It is not yet connected to a backend or authentication system.
          </p>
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

    <!-- ADD / EDIT MODAL -->
    <div v-if="showModal" class="accounts-modal-overlay" @click.self="closeModal">
      <section
        class="accounts-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="accounts-modal-title"
      >
        <div class="accounts-modal-header">
          <div>
            <p class="admin-page-eyebrow">ACCOUNT MANAGEMENT</p>
            <h2 id="accounts-modal-title">
              {{ isEditing ? 'Edit Admin Account' : 'Add Admin Account' }}
            </h2>
            <p>
              {{
                isEditing
                  ? 'Update the administrator account information.'
                  : 'Enter the details to create a new administrator account.'
              }}
            </p>
          </div>

          <button
            type="button"
            class="accounts-modal-close"
            aria-label="Close modal"
            @click="closeModal"
          >
            ×
          </button>
        </div>

        <form class="accounts-form" @submit.prevent="saveAccount">
          <div class="accounts-form-group">
            <label for="account-name">Full Name <span>*</span></label>
            <input
              id="account-name"
              v-model="form.name"
              type="text"
              placeholder="Enter full name"
              required
            />
          </div>

          <div class="accounts-form-group">
            <label for="account-email">Email Address <span>*</span></label>
            <input
              id="account-email"
              v-model="form.email"
              type="email"
              placeholder="Enter email address"
              required
            />
          </div>

          <div class="accounts-form-row">
            <div class="accounts-form-group">
              <label for="account-role">Role <span>*</span></label>
              <select id="account-role" v-model="form.role" required>
                <option>Super Administrator</option>
                <option>Administrator</option>
                <option>Staff</option>
              </select>
            </div>

            <div class="accounts-form-group">
              <label for="account-status">Status</label>
              <select id="account-status" v-model="form.status">
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          <div class="accounts-form-group">
            <label for="account-department">Department <span>*</span></label>
            <input
              id="account-department"
              v-model="form.department"
              type="text"
              placeholder="e.g. Resident Management"
              required
            />
          </div>

          <p v-if="errorMessage" class="accounts-form-error">
            {{ errorMessage }}
          </p>

          <div class="accounts-modal-actions">
            <button type="button" class="admin-secondary-button" @click="closeModal">Cancel</button>

            <button type="submit" class="admin-primary-button">
              <span>✓</span>
              {{ isEditing ? 'Save Changes' : 'Create Account' }}
            </button>
          </div>
        </form>
      </section>
    </div>

    <!-- DELETE CONFIRMATION -->
    <div v-if="showDeleteModal" class="accounts-modal-overlay" @click.self="closeDeleteModal">
      <section class="accounts-delete-modal" role="dialog" aria-modal="true">
        <div class="accounts-delete-icon">!</div>

        <h2>Delete Admin Account?</h2>

        <p>
          Are you sure you want to delete
          <strong>{{ accountToDelete?.name }}</strong
          >? This action cannot be undone.
        </p>

        <div class="accounts-modal-actions">
          <button type="button" class="admin-secondary-button" @click="closeDeleteModal">
            Cancel
          </button>

          <button type="button" class="accounts-confirm-delete" @click="deleteAccount">
            Delete Account
          </button>
        </div>
      </section>
    </div>

    <!-- SUCCESS MESSAGE -->
    <Transition name="accounts-toast">
      <div v-if="successMessage" class="accounts-toast">
        <span>✓</span>
        {{ successMessage }}
      </div>
    </Transition>
  </div>
</template>
