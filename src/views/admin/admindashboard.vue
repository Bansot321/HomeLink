<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import '../../assets/css/admin/admindashboard.css'

import { useRouter } from 'vue-router'

const router = useRouter()

const {
  activePage,
  searchQuery,
  showProfileMenu,
  showNotifications,
  showSidebar,
  selectedPeriod,
  admin,
  navigation,
  statistics,
  collectionData,
  reservationStats,
  reservations,
  concerns,
  notifications,
  unreadCount,
  filteredResidents,
  selectPage,
  approveReservation,
  rejectReservation,
  updateConcern,
  markAllRead,
  toggleNotifications,
  toggleProfileMenu,
  closeMessage,
  logout,
  goToResidentPortal,
} = useAdminDashboard()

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

  // Only measure the original document position when necessary.
  if (remeasure) {
    sidebarNaturalTop = rect.top + window.scrollY - sidebarShift
  }

  // Keep the sidebar's bottom aligned with the viewport bottom.
  const newShift = Math.max(
    0,
    window.scrollY + window.innerHeight - sidebar.offsetHeight - sidebarNaturalTop,
  )

  sidebarShift = newShift

  sidebar.style.setProperty('--admin-sidebar-shift', `${newShift}px`)
}

const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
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
</script>

<template>
  <div class="admin-dashboard-page">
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
            <strong>{{ activePage }}</strong>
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
        <!-- PAGE TITLE -->
        <div class="admin-page-heading">
          <div>
            <p class="admin-page-eyebrow">OVERVIEW</p>
            <h1>Dashboard Overview</h1>
            <p class="admin-page-description">
              Welcome back, {{ admin.name }}. Here's what's happening in your community today.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-secondary-button" @click="goToResidentPortal">
              <span>⌂</span>
              Resident Portal
            </button>

            <button class="admin-primary-button" @click="selectPage('Announcements')">
              <span>＋</span>
              Create Announcement
            </button>
          </div>
        </div>

        <!-- FEEDBACK MESSAGE -->
        <div v-if="activePage !== 'Dashboard'" class="admin-placeholder-message">
          <span>ℹ</span>
          <p>
            {{
              activePage === 'Dashboard'
                ? 'Welcome to your dashboard.'
                : activePage + ' is coming soon. This module will be developed in the next stage.'
            }}
          </p>
          <button @click="selectPage('Dashboard')">Back to Dashboard</button>
        </div>

        <!-- STATISTICS -->
        <section class="admin-statistics-grid">
          <div v-for="(stat, index) in statistics" :key="stat.label" class="admin-stat-card">
            <div class="admin-stat-top">
              <div class="admin-stat-icon" :class="stat.color">
                {{ stat.icon }}
              </div>

              <span v-if="index === 0 || index === 2" class="admin-stat-trend positive">
                ↗ {{ stat.change }}
              </span>

              <span v-else-if="index === 1" class="admin-stat-trend warning">
                {{ stat.change }}
              </span>

              <span v-else class="admin-stat-trend danger">
                {{ stat.change }}
              </span>
            </div>

            <p class="admin-stat-label">{{ stat.label }}</p>
            <h2>{{ stat.value }}</h2>
            <small>{{ stat.description }}</small>
          </div>
        </section>

        <!-- CHARTS -->
        <section class="admin-dashboard-middle">
          <!-- COLLECTION CHART -->
          <div class="admin-panel admin-collection-panel">
            <div class="admin-panel-heading">
              <div>
                <h2>Collection Overview</h2>
                <p>Monthly subdivision payment collections</p>
              </div>

              <select v-model="selectedPeriod">
                <option>This Year</option>
                <option>Last Year</option>
                <option>Last 6 Months</option>
              </select>
            </div>

            <div class="admin-collection-summary">
              <div>
                <h3>₱85,400</h3>
                <span class="admin-collection-change">
                  ↗ 8.5% <small>from previous month</small>
                </span>
              </div>
              <span class="admin-chart-label">PHP</span>
            </div>

            <div class="admin-bar-chart">
              <div class="admin-chart-y-axis">
                <span>100k</span>
                <span>75k</span>
                <span>50k</span>
                <span>25k</span>
                <span>0</span>
              </div>

              <div class="admin-chart-main">
                <div class="admin-chart-grid">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div class="admin-chart-bars">
                  <div v-for="item in collectionData" :key="item.month" class="admin-chart-column">
                    <div
                      class="admin-chart-bar"
                      :class="{ 'current-month': item.month === 'Nov' }"
                      :style="{ height: item.value + '%' }"
                      :title="item.month + ': ₱' + item.value + ',000'"
                    ></div>

                    <small>{{ item.month }}</small>
                  </div>
                </div>
              </div>
            </div>

            <div class="admin-chart-legend">
              <span></span>
              Monthly Collections
            </div>
          </div>

          <!-- RESERVATION CHART -->
          <div class="admin-panel admin-reservation-panel">
            <div class="admin-panel-heading">
              <div>
                <h2>Reservation Summary</h2>
                <p>Facility reservation activity</p>
              </div>

              <button class="admin-text-button" @click="selectPage('Reservations')">
                View All →
              </button>
            </div>

            <div class="admin-reservation-chart">
              <div class="admin-donut-chart">
                <div class="admin-donut-center">
                  <strong>80</strong>
                  <small>Total</small>
                </div>
              </div>
            </div>

            <div class="admin-reservation-legend">
              <div v-for="item in reservationStats" :key="item.label">
                <span :class="item.color"></span>
                <p>{{ item.label }}</p>
                <strong>{{ item.value }}</strong>
              </div>
            </div>
          </div>
        </section>

        <!-- RESIDENTS -->
        <section class="admin-panel admin-residents-panel">
          <div class="admin-panel-heading">
            <div>
              <h2>Recent Residents</h2>
              <p>Recently registered community members</p>
            </div>

            <button class="admin-text-button" @click="$router.push('/admin/residents')">
              View All Residents →
            </button>
          </div>

          <div class="admin-table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>RESIDENT</th>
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

                  <td>{{ resident.house }}</td>
                  <td>{{ resident.date }}</td>

                  <td>
                    <span class="admin-status" :class="resident.status.toLowerCase()">
                      {{ resident.status }}
                    </span>
                  </td>

                  <td>
                    <button class="admin-text-button" @click="$router.push('/admin/residents')">
                      View All Residents →
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredResidents.length === 0">
                  <td colspan="5" class="admin-empty-state">No residents found.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- BOTTOM PANELS -->
        <section class="admin-dashboard-bottom">
          <!-- RESERVATIONS -->
          <div class="admin-panel admin-recent-reservations">
            <div class="admin-panel-heading">
              <div>
                <h2>Recent Reservations</h2>
                <p>Latest facility booking requests</p>
              </div>

              <button class="admin-text-button" @click="$router.push('/admin/reservations')">
                View All →
              </button>
            </div>

            <div class="admin-reservation-list">
              <div
                v-for="reservation in reservations"
                :key="reservation.id"
                class="admin-reservation-item"
              >
                <div class="admin-reservation-item-icon">⌂</div>

                <div class="admin-reservation-info">
                  <strong>{{ reservation.facility }}</strong>
                  <p>{{ reservation.resident }} · {{ reservation.id }}</p>
                  <small> {{ reservation.date }} · {{ reservation.time }} </small>
                </div>

                <div class="admin-reservation-actions">
                  <span class="admin-status" :class="reservation.status.toLowerCase()">
                    {{ reservation.status }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- CONCERNS -->
          <div class="admin-panel admin-concerns-panel">
            <div class="admin-panel-heading">
              <div>
                <h2>Recent Concerns</h2>
                <p>Resident reports requiring attention</p>
              </div>

              <button class="admin-text-button" @click="selectPage('Concerns')">View All →</button>
            </div>

            <div class="admin-concern-list">
              <div v-for="concern in concerns" :key="concern.id" class="admin-concern-item">
                <div class="admin-concern-indicator" :class="concern.priority.toLowerCase()"></div>

                <div class="admin-concern-info">
                  <strong>{{ concern.title }}</strong>
                  <p>{{ concern.resident }} · {{ concern.category }}</p>
                  <small>{{ concern.id }} · {{ concern.priority }} Priority</small>
                </div>

                <select
                  :value="concern.status"
                  @change="updateConcern(concern.id, $event.target.value)"
                >
                  <option>Submitted</option>
                  <option>Under Review</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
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

    <!-- GLOBAL MESSAGE -->
    <div v-if="successMessage" class="admin-toast">
      <span>✓</span>
      {{ successMessage }}
      <button @click="closeMessage">×</button>
    </div>
  </div>
</template>
