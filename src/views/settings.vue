<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import {
  sidebarItems,
  defaultNotifications,
  defaultPreferences,
  loginActivities,
  faqItems,
  appInformation,
} from '../assets/script/settings.js'

import '../assets/css/settings.css'

const router = useRouter()

// =====================================
// ACCOUNT SETTINGS
// =====================================

const account = ref({
  email: 'juan.delacruz@example.com',
  phone: '+63 912 345 6789',
})

const accountForm = ref({ ...account.value })

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const showPasswordForm = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// =====================================
// NOTIFICATION SETTINGS
// =====================================

const notifications = ref(defaultNotifications.map((item) => ({ ...item })))

// =====================================
// PRIVACY AND SECURITY
// =====================================

const twoFactorEnabled = ref(false)
const showLoginActivities = ref(false)
const showSessions = ref(false)

const sessions = ref([
  {
    id: 1,
    device: 'Windows PC',
    browser: 'Chrome',
    location: 'Current device',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 2,
    device: 'Android Phone',
    browser: 'Chrome Mobile',
    location: 'Previously used device',
    lastActive: 'Nov. 20, 2026',
    current: false,
  },
])

// =====================================
// APPEARANCE AND PREFERENCES
// =====================================

const preferences = ref({ ...defaultPreferences })

const savedPreferences = ref({ ...defaultPreferences })

// =====================================
// HELP AND SUPPORT
// =====================================

const openFAQ = ref(null)
const showContactModal = ref(false)
const showTechnicalModal = ref(false)
const showGuideModal = ref(false)

const contactForm = ref({
  subject: '',
  message: '',
})

const technicalForm = ref({
  issue: '',
  description: '',
})

// =====================================
// ABOUT HOMELINK
// =====================================

const showPrivacyPolicy = ref(false)
const showTerms = ref(false)
const showDeveloperInfo = ref(false)

// =====================================
// GENERAL UI
// =====================================

const activeSection = ref('account')
const showSuccessMessage = ref(false)
const successMessage = ref('')

let successTimeout = null

const themeLabel = computed(() => {
  const labels = {
    light: 'Light Mode',
    dark: 'Dark Mode',
    system: 'System Default',
  }

  return labels[preferences.value.theme]
})

onMounted(() => {
  try {
    const storedPreferences = localStorage.getItem('homelinkPreferences')
    const storedNotifications = localStorage.getItem('homelinkNotifications')
    const storedAccount = localStorage.getItem('homelinkAccount')

    if (storedPreferences) {
      preferences.value = {
        ...defaultPreferences,
        ...JSON.parse(storedPreferences),
      }

      savedPreferences.value = { ...preferences.value }
    }

    if (storedNotifications) {
      notifications.value = JSON.parse(storedNotifications)
    }

    if (storedAccount) {
      account.value = {
        ...account.value,
        ...JSON.parse(storedAccount),
      }

      accountForm.value = { ...account.value }
    }

    applyTheme()
  } catch (error) {
    console.error('Unable to load settings:', error)
  }
})

// =====================================
// NAVIGATION
// =====================================

function navigateTo(path) {
  router.push(path)
}

function scrollToSection(id) {
  activeSection.value = id

  document.getElementById(`settings-${id}`)?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })
}

// =====================================
// SUCCESS MESSAGE
// =====================================

function showSuccess(message) {
  successMessage.value = message
  showSuccessMessage.value = true

  clearTimeout(successTimeout)

  successTimeout = setTimeout(() => {
    showSuccessMessage.value = false
  }, 3000)
}

// =====================================
// SAVE ACCOUNT
// =====================================

function saveAccount() {
  if (!accountForm.value.email || !accountForm.value.phone) {
    alert('Please complete all required fields.')
    return
  }

  account.value = { ...accountForm.value }

  localStorage.setItem('homelinkAccount', JSON.stringify(account.value))

  showSuccess('Account information saved successfully!')
}

// =====================================
// CHANGE PASSWORD
// =====================================

function changePassword() {
  const { currentPassword, newPassword, confirmPassword } = passwordForm.value

  if (!currentPassword || !newPassword || !confirmPassword) {
    alert('Please complete all password fields.')
    return
  }

  if (newPassword.length < 8) {
    alert('Your new password must contain at least 8 characters.')
    return
  }

  if (newPassword !== confirmPassword) {
    alert('New passwords do not match.')
    return
  }

  // Front-end demonstration only.
  // Connect this function to your backend password-change API.

  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }

  showPasswordForm.value = false

  showSuccess('Password form validated. Connect your backend to update the password.')
}

// =====================================
// SAVE NOTIFICATIONS
// =====================================

function saveNotifications() {
  localStorage.setItem('homelinkNotifications', JSON.stringify(notifications.value))

  showSuccess('Notification preferences saved!')
}

function toggleAllNotifications(enabled) {
  notifications.value.forEach((item) => {
    item.enabled = enabled
  })

  saveNotifications()
}

// =====================================
// SECURITY
// =====================================

function toggleTwoFactor() {
  twoFactorEnabled.value = !twoFactorEnabled.value

  showSuccess(
    twoFactorEnabled.value ? 'Two-factor preference enabled.' : 'Two-factor preference disabled.',
  )
}

function logoutAllDevices() {
  const confirmed = window.confirm('Are you sure you want to log out from all other devices?')

  if (!confirmed) return

  // Connect this action to your backend session-revocation API.
  sessions.value = sessions.value.filter((session) => session.current)

  showSuccess('Other sessions removed from this demonstration.')
}

// =====================================
// APPEARANCE
// =====================================

function applyTheme() {
  const selectedTheme = preferences.value.theme

  const theme =
    selectedTheme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : selectedTheme

  document.documentElement.setAttribute('data-theme', theme)
}

function savePreferences() {
  localStorage.setItem('homelinkPreferences', JSON.stringify(preferences.value))

  savedPreferences.value = { ...preferences.value }

  applyTheme()

  showSuccess('Appearance and preferences saved!')
}

function resetPreferences() {
  preferences.value = { ...defaultPreferences }
  savePreferences()
}

// =====================================
// HELP AND SUPPORT
// =====================================

function toggleFAQ(id) {
  openFAQ.value = openFAQ.value === id ? null : id
}

function submitContactForm() {
  if (!contactForm.value.subject || !contactForm.value.message) {
    alert('Please complete all fields.')
    return
  }

  // Connect to your administration contact API.

  contactForm.value = {
    subject: '',
    message: '',
  }

  showContactModal.value = false

  showSuccess('Contact form submitted locally. Backend connection required.')
}

function submitTechnicalForm() {
  if (!technicalForm.value.issue || !technicalForm.value.description) {
    alert('Please complete all fields.')
    return
  }

  // Connect to your technical support/report API.

  technicalForm.value = {
    issue: '',
    description: '',
  }

  showTechnicalModal.value = false

  showSuccess('Technical report prepared. Backend connection required.')
}

// =====================================
// LOGOUT
// =====================================

function logout() {
  const confirmed = window.confirm('Are you sure you want to log out?')

  if (confirmed) {
    router.push('/login')
  }
}
</script>

<template>
  <div class="settings-page">
    <div class="settings-content-wrapper">
      <!-- SIDEBAR -->
      <aside class="settings-sidebar">
        <div class="settings-sidebar-logo">
          <div class="settings-logo-icon">
            <svg viewBox="0 0 64 64" fill="none">
              <path
                d="M8 29L32 8L56 29"
                stroke="#173F68"
                stroke-width="5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path d="M15 27V49H49V27" stroke="#173F68" stroke-width="5" stroke-linejoin="round" />
              <path d="M25 49V35H39V49" stroke="#173F68" stroke-width="4" />
              <path
                d="M11 49C11 56 18 58 25 58C32 58 35 55 35 51"
                stroke="#F58220"
                stroke-width="4"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <div class="settings-logo-text">
            <strong>Home<span>link</span></strong>
            <small>Find · Connect · Belong</small>
          </div>
        </div>

        <nav class="settings-sidebar-nav">
          <RouterLink to="/home" class="settings-nav-button"> <span>⌂</span> Home </RouterLink>

          <RouterLink to="/facility" class="settings-nav-button">
            <span>✎</span> Request Facilities
          </RouterLink>

          <RouterLink to="/bills" class="settings-nav-button">
            <span>▣</span> Track Bills
          </RouterLink>

          <RouterLink to="/announcement" class="settings-nav-button">
            <span>⚑</span> View Announcements
          </RouterLink>

          <RouterLink to="/reportconcern" class="settings-nav-button">
            <span>▤</span> Report Concern
          </RouterLink>

          <RouterLink to="/aboutme" class="settings-nav-button">
            <span>♙</span> About Me
          </RouterLink>
        </nav>

        <!-- BOTTOM NAVIGATION -->
        <nav class="settings-sidebar-bottom" aria-label="Account navigation">
          <RouterLink to="/settings" class="settings-nav-button active">
            <span class="settings-nav-icon">⚙</span>
            Settings
          </RouterLink>

          <RouterLink to="/logout" class="settings-nav-button">
            <span class="settings-nav-icon">⇥</span>
            Log Out
          </RouterLink>
        </nav>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="settings-main">
        <div class="settings-content">
          <!-- PAGE HEADER -->
          <header class="settings-header">
            <h1>Settings</h1>
            <p>Manage your account preferences and application settings.</p>
          </header>

          <!-- SUCCESS MESSAGE -->
          <div v-if="showSuccessMessage" class="settings-success-message">
            <span>✓</span>
            {{ successMessage }}
            <button @click="showSuccessMessage = false">×</button>
          </div>

          <!-- SETTINGS NAVIGATION -->
          <div class="settings-section-navigation">
            <button
              v-for="section in [
                { id: 'account', label: 'Account', icon: '♙' },
                { id: 'notifications', label: 'Notifications', icon: '♧' },
                { id: 'security', label: 'Security', icon: '◇' },
                { id: 'appearance', label: 'Appearance', icon: '◐' },
                { id: 'support', label: 'Help & Support', icon: '?' },
                { id: 'about', label: 'About', icon: 'ⓘ' },
              ]"
              :key="section.id"
              :class="{ selected: activeSection === section.id }"
              @click="scrollToSection(section.id)"
            >
              <span>{{ section.icon }}</span>
              {{ section.label }}
            </button>
          </div>

          <!-- ===================================
             ACCOUNT SETTINGS
        ==================================== -->

          <section id="settings-account" class="settings-card">
            <div class="settings-card-heading">
              <div class="settings-heading-icon account-icon">♙</div>
              <div>
                <h2>Account Settings</h2>
                <p>Manage your login and account information.</p>
              </div>
            </div>

            <form class="settings-form" @submit.prevent="saveAccount">
              <div class="settings-form-grid">
                <div class="settings-field">
                  <label>Email Address</label>
                  <input
                    v-model="accountForm.email"
                    type="email"
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div class="settings-field">
                  <label>Phone Number</label>
                  <input
                    v-model="accountForm.phone"
                    type="tel"
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>

              <div class="settings-save-row">
                <button type="submit" class="settings-primary-button">Save Changes</button>
              </div>
            </form>

            <div class="settings-inner-divider"></div>

            <div class="settings-subheading">
              <div>
                <h3>Change Password</h3>
                <p>Update your password to keep your account secure.</p>
              </div>

              <button class="settings-outline-button" @click="showPasswordForm = !showPasswordForm">
                {{ showPasswordForm ? 'Cancel' : 'Change Password' }}
              </button>
            </div>

            <form
              v-if="showPasswordForm"
              class="settings-password-form"
              @submit.prevent="changePassword"
            >
              <div class="settings-field">
                <label>Current Password</label>
                <div class="password-input">
                  <input
                    v-model="passwordForm.currentPassword"
                    :type="showCurrentPassword ? 'text' : 'password'"
                    required
                  />
                  <button type="button" @click="showCurrentPassword = !showCurrentPassword">
                    {{ showCurrentPassword ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>

              <div class="settings-field">
                <label>New Password</label>
                <div class="password-input">
                  <input
                    v-model="passwordForm.newPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    minlength="8"
                    required
                  />
                  <button type="button" @click="showNewPassword = !showNewPassword">
                    {{ showNewPassword ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>

              <div class="settings-field">
                <label>Confirm New Password</label>
                <div class="password-input">
                  <input
                    v-model="passwordForm.confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    required
                  />
                  <button type="button" @click="showConfirmPassword = !showConfirmPassword">
                    {{ showConfirmPassword ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>

              <button type="submit" class="settings-primary-button">Update Password</button>
            </form>
          </section>

          <!-- ===================================
             NOTIFICATIONS
        ==================================== -->

          <section id="settings-notifications" class="settings-card">
            <div class="settings-card-heading">
              <div class="settings-heading-icon notification-icon">♧</div>
              <div>
                <h2>Notification Preferences</h2>
                <p>Choose which updates you want to receive.</p>
              </div>
            </div>

            <div class="settings-toggle-actions">
              <button @click="toggleAllNotifications(true)">Enable All</button>
              <button @click="toggleAllNotifications(false)">Disable All</button>
            </div>

            <div class="settings-option-list">
              <div v-for="item in notifications" :key="item.id" class="settings-option">
                <div class="settings-option-info">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.description }}</p>
                </div>

                <label class="settings-switch">
                  <input v-model="item.enabled" type="checkbox" @change="saveNotifications" />
                  <span class="settings-slider"></span>
                </label>
              </div>
            </div>
          </section>

          <!-- ===================================
             PRIVACY AND SECURITY
        ==================================== -->

          <section id="settings-security" class="settings-card">
            <div class="settings-card-heading">
              <div class="settings-heading-icon security-icon">◇</div>
              <div>
                <h2>Privacy & Security</h2>
                <p>Manage your account protection and login sessions.</p>
              </div>
            </div>

            <div class="settings-option">
              <div class="settings-option-info">
                <h3>Two-Factor Authentication</h3>
                <p>Add an additional verification step when signing in.</p>
                <span class="settings-feature-note">
                  Requires backend and authentication integration.
                </span>
              </div>

              <label class="settings-switch">
                <input type="checkbox" :checked="twoFactorEnabled" @change="toggleTwoFactor" />
                <span class="settings-slider"></span>
              </label>
            </div>

            <div class="settings-inner-divider"></div>

            <div class="settings-subheading">
              <div>
                <h3>Login Activity</h3>
                <p>Review your recent account access.</p>
              </div>

              <button
                class="settings-outline-button"
                @click="showLoginActivities = !showLoginActivities"
              >
                {{ showLoginActivities ? 'Hide' : 'View Activity' }}
              </button>
            </div>

            <div v-if="showLoginActivities" class="settings-login-list">
              <div
                v-for="activity in loginActivities"
                :key="activity.id"
                class="settings-login-item"
              >
                <div class="settings-device-icon">▣</div>
                <div class="settings-login-info">
                  <h3>{{ activity.device }}</h3>
                  <p>{{ activity.browser }} · {{ activity.location }}</p>
                  <small>{{ activity.date }}</small>
                </div>
                <span class="settings-login-status" :class="{ current: activity.current }">
                  {{ activity.current ? 'Current' : 'Previous' }}
                </span>
              </div>
            </div>

            <div class="settings-inner-divider"></div>

            <div class="settings-subheading">
              <div>
                <h3>Active Sessions</h3>
                <p>Manage devices where your account is signed in.</p>
              </div>

              <button class="settings-outline-button" @click="showSessions = !showSessions">
                {{ showSessions ? 'Hide' : 'View Sessions' }}
              </button>
            </div>

            <div v-if="showSessions" class="settings-session-list">
              <div v-for="session in sessions" :key="session.id" class="settings-session-item">
                <div class="settings-device-icon">▣</div>
                <div class="settings-login-info">
                  <h3>{{ session.device }}</h3>
                  <p>{{ session.browser }} · {{ session.location }}</p>
                  <small>{{ session.lastActive }}</small>
                </div>
                <span v-if="session.current" class="settings-login-status current"> Current </span>
              </div>
            </div>

            <div class="settings-logout-all">
              <div>
                <h3>Log Out From All Other Devices</h3>
                <p>End your other active sessions.</p>
              </div>

              <button class="settings-danger-button" @click="logoutAllDevices">Log Out All</button>
            </div>
          </section>

          <!-- ===================================
             APPEARANCE AND PREFERENCES
        ==================================== -->

          <section id="settings-appearance" class="settings-card">
            <div class="settings-card-heading">
              <div class="settings-heading-icon appearance-icon">◐</div>
              <div>
                <h2>Appearance & Preferences</h2>
                <p>Customize how HomeLink looks and feels.</p>
              </div>
            </div>

            <div class="settings-preference-list">
              <div class="settings-preference-item">
                <div>
                  <h3>Theme</h3>
                  <p>Select your preferred appearance.</p>
                </div>

                <select v-model="preferences.theme">
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System Default</option>
                </select>
              </div>

              <div class="settings-preference-item">
                <div>
                  <h3>Language</h3>
                  <p>Choose your preferred language.</p>
                </div>

                <select v-model="preferences.language">
                  <option value="English">English</option>
                  <option value="Filipino">Filipino</option>
                </select>
              </div>

              <div class="settings-preference-item">
                <div>
                  <h3>Text Size</h3>
                  <p>Adjust the size of text in the application.</p>
                </div>

                <select v-model="preferences.textSize">
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>

              <div class="settings-preference-item">
                <div>
                  <h3>Date Format</h3>
                  <p>Choose how dates are displayed.</p>
                </div>

                <select v-model="preferences.dateFormat">
                  <option value="MMM DD, YYYY">Nov 24, 2026</option>
                  <option value="DD/MM/YYYY">24/11/2026</option>
                  <option value="MM/DD/YYYY">11/24/2026</option>
                </select>
              </div>
            </div>

            <div class="settings-save-row">
              <button class="settings-outline-button" @click="resetPreferences">
                Reset Default
              </button>

              <button class="settings-primary-button" @click="savePreferences">
                Save Preferences
              </button>
            </div>

            <p class="settings-theme-note">Current selection: {{ themeLabel }}</p>
          </section>

          <!-- ===================================
             HELP AND SUPPORT
        ==================================== -->

          <section id="settings-support" class="settings-card">
            <div class="settings-card-heading">
              <div class="settings-heading-icon support-icon">?</div>
              <div>
                <h2>Help & Support</h2>
                <p>Find answers and get assistance with HomeLink.</p>
              </div>
            </div>

            <!-- FAQ -->
            <div class="settings-help-item">
              <div class="settings-subheading">
                <div>
                  <h3>Frequently Asked Questions</h3>
                  <p>Find answers to common questions.</p>
                </div>
              </div>

              <div class="settings-faq-list">
                <div v-for="faq in faqItems" :key="faq.id" class="settings-faq">
                  <button @click="toggleFAQ(faq.id)">
                    <span>{{ faq.question }}</span>
                    <span>{{ openFAQ === faq.id ? '−' : '+' }}</span>
                  </button>

                  <div v-if="openFAQ === faq.id" class="settings-faq-answer">
                    {{ faq.answer }}
                  </div>
                </div>
              </div>
            </div>

            <div class="settings-inner-divider"></div>

            <div class="settings-help-options">
              <button @click="showContactModal = true">
                <span class="help-option-icon">✉</span>
                <span>
                  <strong>Contact Administration</strong>
                  <small>Send a message to your subdivision administrator.</small>
                </span>
                <span class="help-arrow">→</span>
              </button>

              <button @click="showTechnicalModal = true">
                <span class="help-option-icon">⚙</span>
                <span>
                  <strong>Report a Technical Problem</strong>
                  <small>Tell us about a problem with the application.</small>
                </span>
                <span class="help-arrow">→</span>
              </button>

              <button @click="showGuideModal = true">
                <span class="help-option-icon">▤</span>
                <span>
                  <strong>User Guide</strong>
                  <small>Learn how to use HomeLink features.</small>
                </span>
                <span class="help-arrow">→</span>
              </button>
            </div>
          </section>

          <!-- ===================================
             ABOUT HOMELINK
        ==================================== -->

          <section id="settings-about" class="settings-card">
            <div class="settings-card-heading">
              <div class="settings-heading-icon about-icon">ⓘ</div>
              <div>
                <h2>About HomeLink</h2>
                <p>Information about your community management application.</p>
              </div>
            </div>

            <div class="settings-app-information">
              <div class="settings-app-logo">
                <span>⌂</span>
              </div>

              <div>
                <h3>{{ appInformation.name }}</h3>
                <p>{{ appInformation.description }}</p>
                <span class="settings-version"> Version {{ appInformation.version }} </span>
              </div>
            </div>

            <div class="settings-inner-divider"></div>

            <div class="settings-about-links">
              <button @click="showDeveloperInfo = !showDeveloperInfo">
                Developer Information
                <span>{{ showDeveloperInfo ? '−' : '→' }}</span>
              </button>

              <div v-if="showDeveloperInfo" class="settings-about-description">
                {{ appInformation.developer }}
              </div>

              <button @click="showTerms = !showTerms">
                Terms and Conditions
                <span>{{ showTerms ? '−' : '→' }}</span>
              </button>

              <div v-if="showTerms" class="settings-about-description">
                <p>
                  HomeLink is intended to provide residents with convenient access to subdivision
                  services, announcements, bills, facility requests, and community concerns.
                </p>
                <p>
                  Residents are responsible for providing accurate information and using the
                  application appropriately.
                </p>
              </div>

              <button @click="showPrivacyPolicy = !showPrivacyPolicy">
                Privacy Policy
                <span>{{ showPrivacyPolicy ? '−' : '→' }}</span>
              </button>

              <div v-if="showPrivacyPolicy" class="settings-about-description">
                <p>
                  HomeLink handles resident information for account management and subdivision
                  services. Personal information should only be accessed by authorized users.
                </p>
                <p>
                  This sample policy must be replaced with your institution's or project's approved
                  privacy policy before deployment.
                </p>
              </div>
            </div>

            <div class="settings-copyright">© 2026 HomeLink. All rights reserved.</div>
          </section>
        </div>
      </main>
    </div>

    <!-- FOOTER -->
    <footer class="settings-footer">
      <div class="settings-footer-logo">
        <div class="settings-footer-house">⌂</div>
        <div>
          <strong>Home<span>link</span></strong>
          <small>Find · Connect · Belong</small>
        </div>
      </div>

      <div class="settings-footer-center">
        <nav>
          <a href="#" @click.prevent="navigateTo('/')">Home</a>
          <a href="#" @click.prevent="navigateTo('/services')">Services</a>
          <a href="#" @click.prevent="navigateTo('/announcements')">Announcements</a>
          <a href="#" @click.prevent="navigateTo('/requests')">My Requests</a>
          <a href="#" @click.prevent="navigateTo('/profile')">Profile</a>
        </nav>

        <p>© 2026 Homelink. All rights reserved.</p>
      </div>

      <div class="settings-footer-socials">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="Twitter">♥</a>
      </div>
    </footer>

    <!-- CONTACT ADMINISTRATION MODAL -->
    <div
      v-if="showContactModal"
      class="settings-modal-overlay"
      @click.self="showContactModal = false"
    >
      <div class="settings-modal">
        <div class="settings-modal-header">
          <h2>Contact Administration</h2>
          <button @click="showContactModal = false">×</button>
        </div>

        <p>Send your message to the subdivision administration.</p>

        <form @submit.prevent="submitContactForm">
          <label>Subject</label>
          <input v-model="contactForm.subject" required placeholder="Enter subject" />

          <label>Message</label>
          <textarea
            v-model="contactForm.message"
            required
            rows="5"
            placeholder="Write your message..."
          ></textarea>

          <button class="settings-primary-button" type="submit">Submit Message</button>
        </form>
      </div>
    </div>

    <!-- TECHNICAL SUPPORT MODAL -->
    <div
      v-if="showTechnicalModal"
      class="settings-modal-overlay"
      @click.self="showTechnicalModal = false"
    >
      <div class="settings-modal">
        <div class="settings-modal-header">
          <h2>Report Technical Problem</h2>
          <button @click="showTechnicalModal = false">×</button>
        </div>

        <p>Describe the technical issue you encountered.</p>

        <form @submit.prevent="submitTechnicalForm">
          <label>Issue Category</label>
          <select v-model="technicalForm.issue" required>
            <option value="" disabled>Select an issue</option>
            <option>Login Problem</option>
            <option>Page Not Loading</option>
            <option>Payment Problem</option>
            <option>Facility Request Problem</option>
            <option>Notification Problem</option>
            <option>Other</option>
          </select>

          <label>Description</label>
          <textarea
            v-model="technicalForm.description"
            required
            rows="5"
            placeholder="Describe the problem..."
          ></textarea>

          <button class="settings-primary-button" type="submit">Submit Report</button>
        </form>
      </div>
    </div>

    <!-- USER GUIDE MODAL -->
    <div v-if="showGuideModal" class="settings-modal-overlay" @click.self="showGuideModal = false">
      <div class="settings-modal">
        <div class="settings-modal-header">
          <h2>HomeLink User Guide</h2>
          <button @click="showGuideModal = false">×</button>
        </div>

        <div class="settings-guide-content">
          <div>
            <strong>Home</strong>
            <p>View community updates and available services.</p>
          </div>

          <div>
            <strong>Request Facilities</strong>
            <p>Submit requests to reserve subdivision facilities.</p>
          </div>

          <div>
            <strong>Track Bills</strong>
            <p>Review your billing records and payment status.</p>
          </div>

          <div>
            <strong>View Announcements</strong>
            <p>Read updates from your subdivision administration.</p>
          </div>

          <div>
            <strong>Report Concern</strong>
            <p>Submit concerns about community facilities and surroundings.</p>
          </div>

          <div>
            <strong>About Me</strong>
            <p>View your resident information and entry pass.</p>
          </div>

          <div>
            <strong>Settings</strong>
            <p>Manage your account, notifications, preferences, and security.</p>
          </div>
        </div>

        <button class="settings-primary-button" @click="showGuideModal = false">Close Guide</button>
      </div>
    </div>
  </div>
</template>
