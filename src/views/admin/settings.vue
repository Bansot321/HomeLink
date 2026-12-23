<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminDashboard } from '../../assets/script/admin/admindashboard.js'
import { useAdminSettings } from '../../assets/script/admin/adminsettings.js'

import '../../assets/css/admin/admindashboard.css'
import '../../assets/css/admin/adminsettings.css'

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
// ADMIN SETTINGS
// ==========================================

const {
  settings,
  activeSection,
  sections,
  sectionDescription,
  isSaving,
  successMessage,
  errorMessage,

  currentPassword,
  newPassword,
  confirmPassword,
  showCurrentPassword,
  showNewPassword,
  showConfirmPassword,
  passwordMessage,
  passwordMessageType,

  saveSettings,
  resetSection,
  changeSection,
  changePassword,
  clearPasswordFields,
  applyAppearance,
  exportSettings,
} = useAdminSettings()

const sidebarElement = ref(null)

let sidebarNaturalTop = 0
let sidebarShift = 0
let sidebarResizeObserver = null
let sidebarAnimationFrame = null
let shouldRemeasure = false

// ==========================================
// SIDEBAR POSITION
// ==========================================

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
// THEME
// ==========================================

function setTheme(theme) {
  settings.appearance.theme = theme
  applyAppearance()
}

// ==========================================
// LIFECYCLE
// ==========================================

onMounted(async () => {
  activePage.value = 'Settings'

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

function saveCurrentSection() {
  saveSettings()

  if (activeSection.value === 'Appearance') {
    applyAppearance()
  }
}

function selectSettingsSection(section) {
  changeSection(section)
  showSidebar.value = false
}

function restoreCurrentSection() {
  resetSection()

  if (activeSection.value === 'Appearance') {
    applyAppearance()
  }
}
</script>

<template>
  <div class="admin-dashboard-page admin-settings-page">
    <!-- MOBILE OVERLAY -->
    <div v-if="showSidebar" class="admin-mobile-overlay" @click="showSidebar = false"></div>

    <!-- ======================================
         MAIN ADMIN SIDEBAR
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

        <button class="admin-sidebar-close" aria-label="Close sidebar" @click="showSidebar = false">
          ×
        </button>
      </div>

      <div class="admin-sidebar-label">WORKSPACE</div>

      <nav class="admin-sidebar-navigation">
        <!--
          The Settings item is generated by this navigation loop.
          Do not add another manual Settings button here.
        -->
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
            <button @click="(navigatePage('Settings'), (showProfileMenu = false))">
              ⚙ Account Settings
            </button>

            <button @click="logout">⇥ Sign Out</button>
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
            <strong>Settings</strong>
          </div>
        </div>

        <div class="admin-topbar-right">
          <div class="admin-search">
            <span>⌕</span>
            <input v-model="searchQuery" type="search" placeholder="Search settings..." />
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

                  <div v-if="!notifications.length" class="settings-empty-notifications">
                    No notifications available.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- ======================================
           PAGE CONTENT
      ======================================= -->

      <main class="admin-dashboard-content settings-content">
        <!-- PAGE HEADING -->
        <div class="admin-page-heading settings-page-heading">
          <div>
            <p class="admin-page-eyebrow">CONFIGURATION</p>
            <h1>Settings</h1>
            <p class="admin-page-description">
              Manage your HomeLink system preferences and administrator account.
            </p>
          </div>

          <div class="settings-heading-actions">
            <button class="admin-secondary-button" @click="exportSettings">
              <span>⇩</span>
              Export Settings
            </button>
          </div>
        </div>

        <!-- ======================================
             HORIZONTAL SETTINGS MENU
        ======================================= -->

        <div class="settings-layout">
          <div class="settings-tabs-wrapper">
            <div class="settings-tabs">
              <button
                v-for="section in sections"
                :key="section.label"
                type="button"
                class="settings-tab"
                :class="{ active: activeSection === section.label }"
                @click="selectSettingsSection(section.label)"
              >
                <span class="settings-tab-icon">
                  {{ section.icon }}
                </span>

                {{ section.label }}
              </button>
            </div>
          </div>

          <!-- ======================================
               SETTINGS MAIN PANEL
          ======================================= -->

          <section class="settings-main-panel">
            <div class="settings-section-heading">
              <div>
                <p>HOMELINK ADMINISTRATION</p>
                <h2>{{ activeSection }}</h2>
                <span>{{ sectionDescription }}</span>
              </div>

              <div class="settings-section-icon">
                {{ sections.find((section) => section.label === activeSection)?.icon }}
              </div>
            </div>

            <!-- ==================================
                 GENERAL SETTINGS
            =================================== -->

            <div v-if="activeSection === 'General'" class="settings-section-content">
              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Subdivision Information</h3>
                  <p>Basic information displayed throughout the system.</p>
                </div>

                <div class="settings-form-grid">
                  <div class="settings-field settings-field-full">
                    <label for="subdivisionName">Subdivision Name</label>
                    <input
                      id="subdivisionName"
                      v-model="settings.general.subdivisionName"
                      type="text"
                      placeholder="Enter subdivision name"
                    />
                  </div>

                  <div class="settings-field settings-field-full">
                    <label for="subdivisionAddress">Subdivision Address</label>
                    <textarea
                      id="subdivisionAddress"
                      v-model="settings.general.address"
                      rows="3"
                      placeholder="Enter subdivision address"
                    ></textarea>
                  </div>

                  <div class="settings-field">
                    <label for="generalEmail">Contact Email</label>
                    <input
                      id="generalEmail"
                      v-model="settings.general.contactEmail"
                      type="email"
                      placeholder="Enter contact email"
                    />
                  </div>

                  <div class="settings-field">
                    <label for="generalPhone">Contact Number</label>
                    <input
                      id="generalPhone"
                      v-model="settings.general.contactNumber"
                      type="tel"
                      placeholder="Enter contact number"
                    />
                  </div>
                </div>
              </div>

              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Regional Preferences</h3>
                  <p>Configure the date and time settings for the system.</p>
                </div>

                <div class="settings-form-grid">
                  <div class="settings-field">
                    <label for="timezone">System Timezone</label>
                    <select id="timezone" v-model="settings.general.timezone">
                      <option value="Asia/Manila">Asia/Manila (UTC+08:00)</option>
                      <option value="Asia/Singapore">Asia/Singapore (UTC+08:00)</option>
                      <option value="Asia/Tokyo">Asia/Tokyo (UTC+09:00)</option>
                      <option value="UTC">UTC (UTC+00:00)</option>
                    </select>
                  </div>

                  <div class="settings-field">
                    <label for="dateFormat">Date Format</label>
                    <select id="dateFormat" v-model="settings.general.dateFormat">
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================================
                 ADMIN PROFILE
            =================================== -->

            <div v-else-if="activeSection === 'Admin Profile'" class="settings-section-content">
              <div class="settings-profile-banner">
                <div class="settings-profile-avatar">
                  {{
                    settings.profile.name
                      .split(' ')
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()
                  }}
                </div>

                <div>
                  <strong>{{ settings.profile.name }}</strong>
                  <span>{{ settings.profile.position }}</span>
                  <small>Administrator account</small>
                </div>
              </div>

              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Personal Information</h3>
                  <p>Update the information associated with your administrator profile.</p>
                </div>

                <div class="settings-form-grid">
                  <div class="settings-field settings-field-full">
                    <label for="adminName">Full Name</label>
                    <input
                      id="adminName"
                      v-model="settings.profile.name"
                      type="text"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div class="settings-field">
                    <label for="adminEmail">Email Address</label>
                    <input
                      id="adminEmail"
                      v-model="settings.profile.email"
                      type="email"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div class="settings-field">
                    <label for="adminPhone">Phone Number</label>
                    <input
                      id="adminPhone"
                      v-model="settings.profile.phone"
                      type="tel"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div class="settings-field settings-field-full">
                    <label for="adminPosition">Position / Role</label>
                    <input
                      id="adminPosition"
                      v-model="settings.profile.position"
                      type="text"
                      placeholder="Enter your position"
                    />
                    <small class="settings-field-hint">
                      This is a display preference. Actual account permissions must be managed by
                      the system.
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================================
                 NOTIFICATIONS
            =================================== -->

            <div v-else-if="activeSection === 'Notifications'" class="settings-section-content">
              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Email Notifications</h3>
                  <p>Choose which activities should send an email notification.</p>
                </div>

                <div class="settings-toggle-list">
                  <div class="settings-toggle-row">
                    <div>
                      <strong>Reservation Updates</strong>
                      <p>Receive updates when residents submit or modify reservations.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.emailReservations" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Payment Notifications</strong>
                      <p>Receive updates about payments and payment verification.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.emailPayments" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Resident Concerns</strong>
                      <p>Receive an email when a new concern is submitted.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.emailConcerns" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Announcements</strong>
                      <p>Receive email notifications about announcement activity.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.emailAnnouncements" type="checkbox" />
                      <span></span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>In-App Notifications</h3>
                  <p>Choose which updates appear in your dashboard notification panel.</p>
                </div>

                <div class="settings-toggle-list">
                  <div class="settings-toggle-row">
                    <div>
                      <strong>Reservation Updates</strong>
                      <p>Show reservation activity in the notification panel.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.inAppReservations" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Payment Updates</strong>
                      <p>Show payment activity in the notification panel.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.inAppPayments" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Concern Updates</strong>
                      <p>Show resident concern activity in the notification panel.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.inAppConcerns" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Announcement Updates</strong>
                      <p>Show announcement activity in the notification panel.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.inAppAnnouncements" type="checkbox" />
                      <span></span>
                    </label>
                  </div>

                  <div class="settings-toggle-row">
                    <div>
                      <strong>Security Alerts</strong>
                      <p>Keep important account and security alerts enabled.</p>
                    </div>
                    <label class="settings-switch">
                      <input v-model="settings.notifications.securityAlerts" type="checkbox" />
                      <span></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================================
                 SECURITY
            =================================== -->

            <div v-else-if="activeSection === 'Security'" class="settings-section-content">
              <div class="settings-security-notice">
                <span>!</span>
                <p>
                  Password changes are currently frontend demonstrations. Connect this form to your
                  authentication backend before using it to update a real administrator password.
                </p>
              </div>

              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Change Password</h3>
                  <p>Choose a strong password to protect your administrator account.</p>
                </div>

                <div class="settings-password-form">
                  <div class="settings-field">
                    <label for="currentPassword">Current Password</label>
                    <div class="settings-password-input">
                      <input
                        id="currentPassword"
                        v-model="currentPassword"
                        :type="showCurrentPassword ? 'text' : 'password'"
                        placeholder="Enter current password"
                      />
                      <button type="button" @click="showCurrentPassword = !showCurrentPassword">
                        {{ showCurrentPassword ? 'Hide' : 'Show' }}
                      </button>
                    </div>
                  </div>

                  <div class="settings-field">
                    <label for="newPassword">New Password</label>
                    <div class="settings-password-input">
                      <input
                        id="newPassword"
                        v-model="newPassword"
                        :type="showNewPassword ? 'text' : 'password'"
                        placeholder="Enter new password"
                      />
                      <button type="button" @click="showNewPassword = !showNewPassword">
                        {{ showNewPassword ? 'Hide' : 'Show' }}
                      </button>
                    </div>
                    <small class="settings-field-hint"> Use at least 8 characters. </small>
                  </div>

                  <div class="settings-field">
                    <label for="confirmPassword">Confirm New Password</label>
                    <div class="settings-password-input">
                      <input
                        id="confirmPassword"
                        v-model="confirmPassword"
                        :type="showConfirmPassword ? 'text' : 'password'"
                        placeholder="Confirm new password"
                      />
                      <button type="button" @click="showConfirmPassword = !showConfirmPassword">
                        {{ showConfirmPassword ? 'Hide' : 'Show' }}
                      </button>
                    </div>
                  </div>

                  <div
                    v-if="passwordMessage"
                    class="settings-password-message"
                    :class="passwordMessageType"
                  >
                    {{ passwordMessage }}
                  </div>

                  <div class="settings-password-actions">
                    <button class="admin-secondary-button" @click="clearPasswordFields">
                      Clear Fields
                    </button>

                    <button class="admin-primary-button" @click="changePassword">
                      Change Password
                    </button>
                  </div>
                </div>
              </div>

              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Session Preferences</h3>
                  <p>Configure how long an administrator session may remain inactive.</p>
                </div>

                <div class="settings-form-grid">
                  <div class="settings-field">
                    <label for="sessionTimeout">Session Timeout</label>
                    <select id="sessionTimeout" v-model="settings.security.sessionTimeout">
                      <option value="15">15 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="120">2 hours</option>
                      <option value="0">Never (not recommended)</option>
                    </select>
                  </div>
                </div>

                <div class="settings-toggle-row settings-security-toggle">
                  <div>
                    <strong>Two-Factor Authentication</strong>
                    <p>
                      Enable this preference when two-factor authentication is supported by the
                      authentication backend.
                    </p>
                  </div>

                  <label class="settings-switch">
                    <input v-model="settings.security.twoFactorEnabled" type="checkbox" />
                    <span></span>
                  </label>
                </div>
              </div>
            </div>

            <!-- ==================================
                 APPEARANCE
            =================================== -->

            <div v-else-if="activeSection === 'Appearance'" class="settings-section-content">
              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Theme Preferences</h3>
                  <p>Choose the appearance of your administrator dashboard.</p>
                </div>

                <div class="settings-choice-grid">
                  <button
                    type="button"
                    class="settings-theme-card"
                    :class="{ selected: settings.appearance.theme === 'light' }"
                    @click="setTheme('light')"
                  >
                    <div class="settings-theme-preview light-preview">
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>

                    <span>
                      <strong>Light Mode</strong>
                      <small>Bright and clean interface</small>
                    </span>

                    <span class="settings-choice-radio">
                      {{ settings.appearance.theme === 'light' ? '✓' : '' }}
                    </span>
                  </button>

                  <button
                    type="button"
                    class="settings-theme-card"
                    :class="{ selected: settings.appearance.theme === 'dark' }"
                    @click="setTheme('dark')"
                  >
                    <div class="settings-theme-preview dark-preview">
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>

                    <span>
                      <strong>Dark Mode</strong>
                      <small>Darker interface preference</small>
                    </span>

                    <span class="settings-choice-radio">
                      {{ settings.appearance.theme === 'dark' ? '✓' : '' }}
                    </span>
                  </button>
                </div>

                <p class="settings-appearance-note">
                  Theme preference is saved locally. The full dashboard dark theme will require
                  corresponding styles across the other admin pages.
                </p>
              </div>

              <div class="settings-form-section">
                <div class="settings-form-heading">
                  <h3>Display Density</h3>
                  <p>Choose the spacing preference for supported interface elements.</p>
                </div>

                <div class="settings-density-options">
                  <label
                    class="settings-density-option"
                    :class="{ selected: settings.appearance.density === 'comfortable' }"
                  >
                    <input v-model="settings.appearance.density" type="radio" value="comfortable" />
                    <span>
                      <strong>Comfortable</strong>
                      <small>More spacing between elements</small>
                    </span>
                  </label>

                  <label
                    class="settings-density-option"
                    :class="{ selected: settings.appearance.density === 'compact' }"
                  >
                    <input v-model="settings.appearance.density" type="radio" value="compact" />
                    <span>
                      <strong>Compact</strong>
                      <small>Less spacing and more content</small>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <!-- ==================================
                 BOTTOM ACTIONS
            =================================== -->

            <div class="settings-bottom-actions">
              <button class="settings-reset-button" @click="restoreCurrentSection">
                Restore Defaults
              </button>

              <div>
                <span class="settings-unsaved-hint"> Remember to save your changes. </span>

                <button
                  class="admin-primary-button settings-save-button"
                  :disabled="isSaving"
                  @click="saveCurrentSection"
                >
                  <span>{{ isSaving ? '...' : '✓' }}</span>
                  {{ isSaving ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>
            </div>
          </section>
        </div>

        <!-- ======================================
             SYSTEM INFORMATION
        ======================================= -->

        <section class="settings-system-information">
          <div>
            <div class="settings-system-icon">⌂</div>
            <div>
              <strong>HomeLink Administration System</strong>
              <p>Subdivision Management System · Frontend Configuration</p>
            </div>
          </div>

          <span>Version 1.0.0</span>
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

    <!-- SUCCESS TOAST -->
    <Transition name="settings-toast">
      <div v-if="successMessage" class="admin-toast settings-toast-success">
        <span>✓</span>
        {{ successMessage }}
      </div>
    </Transition>

    <!-- ERROR TOAST -->
    <Transition name="settings-toast">
      <div v-if="errorMessage" class="admin-toast settings-toast-error">
        <span>!</span>
        {{ errorMessage }}
      </div>
    </Transition>
  </div>
</template>
