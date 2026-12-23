<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminAnnouncements } from '../../assets/script/admin/adminannouncement.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminannouncement.css'

const router = useRouter()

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

const {
  announcements,
  handleImageUpload,
  removeAnnouncementImage,
  activeFilter,
  searchQuery,
  categoryFilter,
  priorityFilter,
  sortOrder,

  publishedAnnouncements,
  draftAnnouncements,
  archivedAnnouncements,
  scheduledAnnouncements,
  filteredAnnouncements,

  showAnnouncementModal,
  showDetailsModal,
  editingAnnouncement,
  selectedAnnouncement,
  announcementForm,
  formError,
  successMessage,

  selectFilter,
  clearFilters,
  openCreateModal,
  openEditModal,
  closeAnnouncementModal,
  saveAnnouncement,
  viewAnnouncement,
  closeDetailsModal,
  publishAnnouncement,
  unpublishAnnouncement,
  archiveAnnouncement,
  restoreAnnouncement,
  deleteAnnouncement,
  formatDate,
  formatDateTime,
  closeMessage,
} = useAdminAnnouncements()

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
  selectPage('Announcements')

  await nextTick()
  updateSidebarPosition(true)

  window.addEventListener('scroll', handleSidebarScroll, { passive: true })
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
const goToAccountSettings = () => {
  router.push('/admin/settings')
  showProfileMenu.value = false
}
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

function getStatusClass(status) {
  return String(status || '')
    .toLowerCase()
    .replace(/\s+/g, '-')
}

function getPriorityClass(priority) {
  return String(priority || '').toLowerCase()
}

function getCategoryIcon(category) {
  const icons = {
    Community: '⌂',
    Maintenance: '⚒',
    Events: '✦',
    Payments: '₱',
    Security: '♙',
    General: '▤',
  }

  return icons[category] || '▤'
}

function handleBackdropClick(event) {
  if (event.target === event.currentTarget) closeAnnouncementModal()
}

function handleDetailsBackdropClick(event) {
  if (event.target === event.currentTarget) closeDetailsModal()
}
</script>

<template>
  <div class="admin-dashboard-page announcements-page">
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
            <strong>{{ activePage }}</strong>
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

                  <div v-if="notifications.length === 0" class="admin-empty-state">
                    No notifications.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <main class="admin-dashboard-content announcements-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading announcements-heading">
          <div>
            <p class="admin-page-eyebrow">COMMUNITY COMMUNICATION</p>
            <h1>Announcements</h1>
            <p class="admin-page-description">
              Create and manage important updates, notices, and announcements for your residents.
            </p>
          </div>

          <div class="admin-heading-actions">
            <button class="admin-primary-button" @click="openCreateModal">
              <span>＋</span>
              Create Announcement
            </button>
          </div>
        </div>

        <!-- STATISTICS -->
        <section class="announcement-stats-grid">
          <div class="announcement-stat-card">
            <div class="announcement-stat-icon total">▤</div>
            <div>
              <p>Total Announcements</p>
              <h2>{{ announcements.length }}</h2>
              <small>All announcement records</small>
            </div>
          </div>

          <div class="announcement-stat-card">
            <div class="announcement-stat-icon published">✓</div>
            <div>
              <p>Published</p>
              <h2>{{ publishedAnnouncements.length }}</h2>
              <small>Visible announcement status</small>
            </div>
          </div>

          <div class="announcement-stat-card">
            <div class="announcement-stat-icon drafts">✎</div>
            <div>
              <p>Drafts</p>
              <h2>{{ draftAnnouncements.length }}</h2>
              <small>Saved but not published</small>
            </div>
          </div>

          <div class="announcement-stat-card">
            <div class="announcement-stat-icon archived">▣</div>
            <div>
              <p>Archived</p>
              <h2>{{ archivedAnnouncements.length }}</h2>
              <small>Stored older announcements</small>
            </div>
          </div>
        </section>

        <!-- ANNOUNCEMENT MANAGEMENT -->
        <section class="admin-panel announcement-management-panel">
          <div class="announcement-panel-heading">
            <div>
              <h2>Manage Announcements</h2>
              <p>Review, update, and organize your community announcements.</p>
            </div>

            <span class="announcement-record-count">
              {{ filteredAnnouncements.length }}
              {{ filteredAnnouncements.length === 1 ? 'record' : 'records' }}
            </span>
          </div>

          <!-- STATUS FILTERS -->
          <div class="announcement-tabs">
            <button
              v-for="filter in ['All', 'Published', 'Draft', 'Archived']"
              :key="filter"
              :class="{ active: activeFilter === filter }"
              @click="selectFilter(filter)"
            >
              {{ filter }}
              <span>
                {{
                  filter === 'All'
                    ? announcements.length
                    : filter === 'Published'
                      ? publishedAnnouncements.length
                      : filter === 'Draft'
                        ? draftAnnouncements.length
                        : archivedAnnouncements.length
                }}
              </span>
            </button>
          </div>

          <!-- FILTER TOOLBAR -->
          <div class="announcement-toolbar">
            <div class="announcement-search">
              <span>⌕</span>
              <input v-model="searchQuery" type="search" placeholder="Search announcements..." />
            </div>

            <select v-model="categoryFilter">
              <option>All Categories</option>
              <option>Community</option>
              <option>Maintenance</option>
              <option>Events</option>
              <option>Payments</option>
              <option>Security</option>
              <option>General</option>
            </select>

            <select v-model="priorityFilter">
              <option>All Priorities</option>
              <option>Urgent</option>
              <option>High</option>
              <option>Normal</option>
              <option>Low</option>
            </select>

            <select v-model="sortOrder">
              <option>Newest First</option>
              <option>Oldest First</option>
            </select>

            <button class="announcement-clear-button" @click="clearFilters">Clear</button>
          </div>

          <!-- ANNOUNCEMENT CARDS -->
          <div v-if="filteredAnnouncements.length" class="announcement-list">
            <article
              v-for="announcement in filteredAnnouncements"
              :key="announcement.id"
              class="announcement-card"
            >
              <div class="announcement-card-main">
                <img
                  v-if="announcement.image"
                  :src="announcement.image"
                  class="announcement-card-image"
                  alt="Announcement image"
                />
                <div class="announcement-card-icon">
                  {{ getCategoryIcon(announcement.category) }}
                </div>

                <div class="announcement-card-content">
                  <div class="announcement-card-labels">
                    <span class="announcement-category">
                      {{ announcement.category }}
                    </span>

                    <span
                      class="announcement-priority"
                      :class="getPriorityClass(announcement.priority)"
                    >
                      {{ announcement.priority }} Priority
                    </span>

                    <span class="announcement-status" :class="getStatusClass(announcement.status)">
                      {{ announcement.status }}
                    </span>
                  </div>

                  <h3>{{ announcement.title }}</h3>

                  <p class="announcement-excerpt">
                    {{ announcement.content }}
                  </p>

                  <div class="announcement-meta">
                    <span>◷ {{ formatDate(announcement.publishDate) }}</span>
                    <span>◎ {{ announcement.audience }}</span>
                    <span class="announcement-id">{{ announcement.id }}</span>
                  </div>
                </div>
              </div>

              <div class="announcement-card-actions">
                <button
                  class="announcement-action-button view"
                  title="View announcement"
                  @click="viewAnnouncement(announcement)"
                >
                  View
                </button>

                <button
                  class="announcement-action-button"
                  title="Edit announcement"
                  @click="openEditModal(announcement)"
                >
                  Edit
                </button>

                <button
                  v-if="announcement.status === 'Draft' || announcement.status === 'Archived'"
                  class="announcement-action-button publish"
                  @click="publishAnnouncement(announcement)"
                >
                  Publish
                </button>

                <button
                  v-if="announcement.status === 'Published'"
                  class="announcement-action-button"
                  @click="unpublishAnnouncement(announcement)"
                >
                  Unpublish
                </button>

                <button
                  v-if="announcement.status !== 'Archived'"
                  class="announcement-action-button archive"
                  @click="archiveAnnouncement(announcement)"
                >
                  Archive
                </button>

                <button
                  v-if="announcement.status === 'Archived'"
                  class="announcement-action-button publish"
                  @click="restoreAnnouncement(announcement)"
                >
                  Restore
                </button>

                <button
                  class="announcement-action-button delete"
                  title="Delete announcement"
                  @click="deleteAnnouncement(announcement)"
                >
                  Delete
                </button>
              </div>
            </article>
          </div>

          <!-- EMPTY STATE -->
          <div v-else class="announcement-empty">
            <div class="announcement-empty-icon">▤</div>
            <h3>No announcements found</h3>
            <p>
              There are no announcements matching your current filters. Try changing your search or
              create a new announcement.
            </p>
            <button class="admin-primary-button" @click="openCreateModal">
              ＋ Create Announcement
            </button>
            <button class="announcement-reset-link" @click="clearFilters">Clear filters</button>
          </div>
        </section>

        <!-- INFORMATION PANEL -->
        <section class="announcement-info-panel">
          <div class="announcement-info-icon">ℹ</div>
          <div>
            <strong>Announcement publishing</strong>
            <p>
              Published announcements are marked as visible in the system. Drafts remain
              unpublished, while archived announcements are kept for record purposes. This frontend
              version stores announcement data in this browser only.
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

    <!-- CREATE / EDIT MODAL -->
    <div
      v-if="showAnnouncementModal"
      class="announcement-modal-overlay"
      @click="handleBackdropClick"
    >
      <section class="announcement-modal">
        <div class="announcement-modal-header">
          <div>
            <p class="admin-page-eyebrow">ANNOUNCEMENT MANAGEMENT</p>
            <h2>
              {{ editingAnnouncement ? 'Edit Announcement' : 'Create Announcement' }}
            </h2>
            <p>Fill in the details below to prepare your community announcement.</p>
          </div>

          <button
            class="announcement-modal-close"
            aria-label="Close modal"
            @click="closeAnnouncementModal"
          >
            ×
          </button>
        </div>

        <form class="announcement-form" @submit.prevent="saveAnnouncement">
          <div class="announcement-form-field">
            <label for="announcement-title">Announcement Title <span>*</span></label>
            <input
              id="announcement-title"
              v-model="announcementForm.title"
              type="text"
              maxlength="120"
              placeholder="Enter announcement title"
              required
            />
          </div>

          <div class="announcement-form-row">
            <div class="announcement-form-field">
              <label for="announcement-category">Category</label>
              <select id="announcement-category" v-model="announcementForm.category">
                <option>Community</option>
                <option>Maintenance</option>
                <option>Events</option>
                <option>Payments</option>
                <option>Security</option>
                <option>General</option>
              </select>
            </div>

            <div class="announcement-form-field">
              <label for="announcement-priority">Priority</label>
              <select id="announcement-priority" v-model="announcementForm.priority">
                <option>Low</option>
                <option>Normal</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
          </div>

          <div class="announcement-form-field">
            <label for="announcement-audience">Target Audience</label>
            <select id="announcement-audience" v-model="announcementForm.audience">
              <option>All Residents</option>
              <option>Homeowners</option>
              <option>Tenants</option>
              <option>Selected Residents</option>
            </select>
            <small> Selected Residents is a placeholder for future recipient selection. </small>
          </div>
          <!-- OPTIONAL ANNOUNCEMENT IMAGE -->
          <div class="announcement-form-field">
            <label>Announcement Image <span class="optional-label">(Optional)</span></label>

            <div class="announcement-image-upload">
              <div v-if="announcementForm.image" class="announcement-image-preview">
                <img :src="announcementForm.image" alt="Announcement image preview" />

                <button
                  type="button"
                  class="announcement-remove-image"
                  @click="removeAnnouncementImage"
                >
                  ×
                </button>
              </div>

              <label v-else for="announcement-image-input" class="announcement-upload-box">
                <span class="announcement-upload-icon">＋</span>
                <strong>Upload an image</strong>
                <small>JPG, PNG, or WEBP · Maximum 2 MB</small>
                <span class="announcement-upload-button">Choose Image</span>
              </label>

              <input
                id="announcement-image-input"
                class="announcement-hidden-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                @change="handleImageUpload"
              />
            </div>

            <small>
              Adding an image is optional. You can remove or replace it before saving.
            </small>
          </div>

          <div class="announcement-form-field">
            <label for="announcement-content">Announcement Details <span>*</span></label>
            <textarea
              id="announcement-content"
              v-model="announcementForm.content"
              rows="6"
              maxlength="5000"
              placeholder="Write the announcement details here..."
              required
            ></textarea>
            <small class="announcement-character-count">
              {{ announcementForm.content.length }} / 5000 characters
            </small>
          </div>

          <div class="announcement-form-row">
            <div class="announcement-form-field">
              <label for="announcement-date">Publication Date</label>
              <input
                id="announcement-date"
                v-model="announcementForm.publishDate"
                type="date"
                required
              />
            </div>

            <div class="announcement-form-field">
              <label for="announcement-status">Save As</label>
              <select id="announcement-status" v-model="announcementForm.status">
                <option>Draft</option>
                <option>Published</option>
              </select>
            </div>
          </div>

          <div v-if="formError" class="announcement-form-error">
            <span>!</span>
            {{ formError }}
          </div>

          <div class="announcement-modal-actions">
            <button
              type="button"
              class="announcement-cancel-button"
              @click="closeAnnouncementModal"
            >
              Cancel
            </button>

            <button type="submit" class="admin-primary-button">
              {{ editingAnnouncement ? 'Save Changes' : 'Save Announcement' }}
            </button>
          </div>
        </form>
      </section>
    </div>

    <!-- ANNOUNCEMENT DETAILS MODAL -->
    <div
      v-if="showDetailsModal && selectedAnnouncement"
      class="announcement-modal-overlay"
      @click="handleDetailsBackdropClick"
    >
      <section class="announcement-details-modal">
        <div class="announcement-modal-header">
          <div>
            <p class="admin-page-eyebrow">ANNOUNCEMENT PREVIEW</p>
            <h2>Announcement Details</h2>
          </div>

          <button
            class="announcement-modal-close"
            aria-label="Close details"
            @click="closeDetailsModal"
          >
            ×
          </button>
        </div>

        <div class="announcement-preview">
          <img
            v-if="selectedAnnouncement.image"
            :src="selectedAnnouncement.image"
            class="announcement-preview-image"
            alt="Announcement image"
          />
          <div class="announcement-card-labels">
            <span class="announcement-category">
              {{ selectedAnnouncement.category }}
            </span>
            <span
              class="announcement-priority"
              :class="getPriorityClass(selectedAnnouncement.priority)"
            >
              {{ selectedAnnouncement.priority }} Priority
            </span>
            <span class="announcement-status" :class="getStatusClass(selectedAnnouncement.status)">
              {{ selectedAnnouncement.status }}
            </span>
          </div>

          <h1>{{ selectedAnnouncement.title }}</h1>

          <div class="announcement-preview-meta">
            <span>Publication date: {{ formatDate(selectedAnnouncement.publishDate) }}</span>
            <span>Audience: {{ selectedAnnouncement.audience }}</span>
            <span>Reference: {{ selectedAnnouncement.id }}</span>
          </div>

          <div class="announcement-preview-content">
            {{ selectedAnnouncement.content }}
          </div>

          <div class="announcement-preview-updated">
            Last updated: {{ formatDateTime(selectedAnnouncement.updatedAt) }}
          </div>
        </div>

        <div class="announcement-modal-actions">
          <button class="announcement-cancel-button" @click="closeDetailsModal">Close</button>
          <button
            class="admin-primary-button"
            @click="(closeDetailsModal(), openEditModal(selectedAnnouncement))"
          >
            Edit Announcement
          </button>
        </div>
      </section>
    </div>

    <!-- TOAST -->
    <div v-if="successMessage" class="admin-toast announcement-toast">
      <span>✓</span>
      {{ successMessage }}
      <button @click="closeMessage">×</button>
    </div>
  </div>
</template>
