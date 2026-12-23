<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import {
  concernCategories,
  concernStatuses,
  getConcerns,
  saveConcern,
  updateConcern,
  generateTrackingCode,
  formatDate,
  getStatusClass,
  getStatusSteps,
} from '../assets/script/reportconcern.js'

import '../assets/css/reportconcern.css'

const activeTab = ref('my-concerns')
const concerns = ref([])
const searchQuery = ref('')
const selectedFilter = ref('All')

const showSubmitForm = ref(false)
const showDetails = ref(false)
const selectedConcern = ref(null)

const isAnonymous = ref(false)
const uploadedPhoto = ref(null)
const photoPreview = ref('')
const trackingInput = ref('')
const trackingError = ref('')

const form = ref({
  category: '',
  title: '',
  description: '',
  location: '',
  dateTime: '',
})

const feedback = ref({
  rating: 5,
  comment: '',
})

const filteredConcerns = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return concerns.value.filter((concern) => {
    const matchesFilter = selectedFilter.value === 'All' || concern.status === selectedFilter.value

    const searchableText = [concern.title, concern.trackingCode, concern.category]
      .map((value) => String(value || '').toLowerCase())
      .join(' ')

    return matchesFilter && (!query || searchableText.includes(query))
  })
})

const concernStats = computed(() => ({
  total: concerns.value.length,
  pending: concerns.value.filter((concern) => concern.status === 'Pending').length,
  inProgress: concerns.value.filter(
    (concern) => concern.status === 'In Progress' || concern.status === 'Under Review',
  ).length,
  resolved: concerns.value.filter((concern) => concern.status === 'Resolved').length,
}))

onMounted(() => {
  refreshConcerns()

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant',
  })

  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  clearPhotoPreview()
  document.removeEventListener('keydown', handleEscape)
  document.body.classList.remove('modal-open')
})

function refreshConcerns() {
  concerns.value = getConcerns()
}

function clearPhotoPreview() {
  if (photoPreview.value) {
    URL.revokeObjectURL(photoPreview.value)
  }

  photoPreview.value = ''
}

function resetForm() {
  clearPhotoPreview()

  form.value = {
    category: '',
    title: '',
    description: '',
    location: '',
    dateTime: '',
  }

  isAnonymous.value = false
  uploadedPhoto.value = null
}

function closeSubmitForm() {
  showSubmitForm.value = false
  resetForm()
}

function handlePhotoUpload(event) {
  const file = event.target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file.')
    event.target.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Image must be 5MB or smaller.')
    event.target.value = ''
    return
  }

  clearPhotoPreview()

  uploadedPhoto.value = file
  photoPreview.value = URL.createObjectURL(file)
}

function removePhoto(event) {
  event?.preventDefault()
  event?.stopPropagation()

  clearPhotoPreview()
  uploadedPhoto.value = null
}

function submitConcern() {
  const category = form.value.category
  const title = form.value.title.trim()
  const description = form.value.description.trim()

  if (!category || !title || !description) {
    alert('Please complete all required fields.')
    return
  }

  const now = new Date().toISOString()
  const trackingCode = generateTrackingCode()

  const newConcern = {
    id: trackingCode,
    trackingCode,
    category,
    title,
    description,
    location: form.value.location.trim() || 'Not specified',
    dateTime: form.value.dateTime || null,
    isAnonymous: isAnonymous.value,
    submittedBy: isAnonymous.value ? null : 'Resident',
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
    photoName: uploadedPhoto.value?.name || null,

    timeline: [
      {
        status: 'Submitted',
        message: 'Your concern has been successfully submitted.',
        date: now,
      },
    ],

    adminUpdates: [],
    feedback: null,
  }

  saveConcern(newConcern)
  refreshConcerns()

  alert(
    `Your concern has been submitted!\n\nTracking Code: ${trackingCode}\n\nPlease save this code to monitor your concern.`,
  )

  closeSubmitForm()
  activeTab.value = 'my-concerns'
}

function viewConcern(concern) {
  selectedConcern.value = concern

  feedback.value = {
    rating: concern.feedback?.rating || 5,
    comment: concern.feedback?.comment || '',
  }

  showDetails.value = true
  document.body.classList.add('modal-open')
}

function closeDetails() {
  showDetails.value = false
  selectedConcern.value = null

  feedback.value = {
    rating: 5,
    comment: '',
  }

  document.body.classList.remove('modal-open')
}

function trackAnonymousConcern() {
  trackingError.value = ''

  const code = trackingInput.value.trim().toUpperCase()

  if (!code) {
    trackingError.value = 'Please enter your tracking code.'
    return
  }

  const result = getConcerns().find(
    (concern) => String(concern.trackingCode || '').toUpperCase() === code,
  )

  if (!result) {
    trackingError.value = 'No concern found using that tracking code.'
    return
  }

  viewConcern(result)
}

function submitFeedback() {
  if (!selectedConcern.value) return

  const concernId = selectedConcern.value.id
  const now = new Date().toISOString()

  const updated = updateConcern(concernId, (concern) => ({
    ...concern,
    feedback: {
      rating: feedback.value.rating,
      comment: feedback.value.comment.trim(),
      date: now,
    },
    updatedAt: now,
  }))

  if (!updated) return

  refreshConcerns()
  selectedConcern.value = updated

  alert('Thank you for your feedback!')
}

function reopenConcern() {
  if (!selectedConcern.value) return

  const concernId = selectedConcern.value.id
  const now = new Date().toISOString()

  const updated = updateConcern(concernId, (concern) => ({
    ...concern,
    status: 'Pending',
    updatedAt: now,
    feedback: null,

    timeline: [
      ...(concern.timeline || []),
      {
        status: 'Reopened',
        message: 'The resident reported that the concern has not been fully resolved.',
        date: now,
      },
    ],
  }))

  if (!updated) return

  refreshConcerns()
  selectedConcern.value = updated

  feedback.value = {
    rating: 5,
    comment: '',
  }
}

function stepsFor(concern) {
  return getStatusSteps(concern.status, concern.timeline || [])
}

function statusClass(status) {
  return getStatusClass(status)
}

function handleEscape(event) {
  if (event.key === 'Escape') {
    if (showDetails.value) closeDetails()
    else if (showSubmitForm.value) closeSubmitForm()
  }
}
</script>

<template>
  <div class="concern-page">
    <!-- SIDEBAR + MAIN CONTENT -->
    <div class="concern-layout-wrapper">
      <aside class="concern-sidebar">
        <RouterLink to="/home" class="concern-brand" aria-label="HomeLink home">
          <div class="concern-brand-mark">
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

          <span class="concern-brand-copy">
            <strong>Home<span>link</span></strong>
            <small>Find • Connect • Belong</small>
          </span>
        </RouterLink>

        <nav class="concern-navigation" aria-label="Main navigation">
          <RouterLink to="/home" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">⌂</span>
            <span>Home</span>
          </RouterLink>

          <RouterLink to="/facility" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">✎</span>
            <span>Request Facilities</span>
          </RouterLink>

          <RouterLink to="/bills" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">▣</span>
            <span>Track Bills</span>
          </RouterLink>

          <RouterLink to="/announcement" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">⚑</span>
            <span>View Announcements</span>
          </RouterLink>

          <RouterLink to="/reportconcern" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">▤</span>
            <span>Report Concern</span>
          </RouterLink>

          <RouterLink to="/aboutme" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">♙</span>
            <span>About Me</span>
          </RouterLink>
        </nav>

        <nav class="concern-side-bottom" aria-label="Account navigation">
          <RouterLink to="/settings" class="concern-nav-link" active-class="active">
            <span class="concern-nav-icon">⚙</span>
            <span>Settings</span>
          </RouterLink>

          <a href="#" class="about-nav-button"> <span class="nav-icon">⇥</span> Log Out </a>
        </nav>
      </aside>

      <main class="concern-main">
        <!-- PAGE HEADING -->
        <header class="concern-heading">
          <div>
            <span class="concern-eyebrow">RESIDENT SERVICES</span>
            <h1>Concern Center</h1>
            <p>Submit a concern and keep track of its progress until it is resolved.</p>
          </div>

          <button type="button" class="concern-primary-button" @click="showSubmitForm = true">
            <span>＋</span>
            Submit a Concern
          </button>
        </header>

        <!-- OVERVIEW -->
        <section class="concern-stats">
          <div class="concern-stat-card">
            <div class="concern-stat-icon total-icon">▤</div>
            <div>
              <span>Total Concerns</span>
              <strong>{{ concernStats.total }}</strong>
            </div>
          </div>

          <div class="concern-stat-card">
            <div class="concern-stat-icon pending-icon">◷</div>
            <div>
              <span>Pending</span>
              <strong>{{ concernStats.pending }}</strong>
            </div>
          </div>

          <div class="concern-stat-card">
            <div class="concern-stat-icon progress-icon">↻</div>
            <div>
              <span>In Progress</span>
              <strong>{{ concernStats.inProgress }}</strong>
            </div>
          </div>

          <div class="concern-stat-card">
            <div class="concern-stat-icon resolved-icon">✓</div>
            <div>
              <span>Resolved</span>
              <strong>{{ concernStats.resolved }}</strong>
            </div>
          </div>
        </section>

        <!-- TABS -->

        <!-- MY CONCERNS -->
        <section v-if="activeTab === 'my-concerns'">
          <div class="concern-section-heading">
            <h2>Submitted Concerns</h2>
            <p>Review the status and updates of your reports.</p>
          </div>

          <div class="concern-toolbar">
            <label class="concern-search-box">
              <span aria-hidden="true">⌕</span>
              <input
                v-model="searchQuery"
                type="search"
                placeholder="Search concern or tracking ID..."
                aria-label="Search concerns"
              />

              <button
                v-if="searchQuery"
                type="button"
                aria-label="Clear search"
                @click="searchQuery = ''"
              >
                ×
              </button>
            </label>

            <select v-model="selectedFilter" aria-label="Filter concerns by status">
              <option value="All">All Statuses</option>
              <option v-for="status in concernStatuses" :key="status" :value="status">
                {{ status }}
              </option>
            </select>
          </div>

          <div v-if="filteredConcerns.length" class="concern-list">
            <article v-for="concern in filteredConcerns" :key="concern.id" class="concern-item">
              <div class="concern-item-top">
                <div class="concern-item-copy">
                  <span class="concern-category">{{ concern.category }}</span>
                  <h3>{{ concern.title }}</h3>
                  <p class="concern-description">{{ concern.description }}</p>
                </div>

                <span class="concern-status-badge" :class="statusClass(concern.status)">
                  {{ concern.status }}
                </span>
              </div>

              <div class="concern-meta">
                <span><strong>ID:</strong> {{ concern.trackingCode }}</span>
                <span><strong>Submitted:</strong> {{ formatDate(concern.createdAt) }}</span>
                <span v-if="concern.isAnonymous" class="anonymous-label">◉ Anonymous</span>
              </div>

              <div class="concern-item-bottom">
                <span class="updated-label">
                  Last updated {{ formatDate(concern.updatedAt) }}
                </span>

                <button type="button" class="concern-text-button" @click="viewConcern(concern)">
                  View Details →
                </button>
              </div>
            </article>
          </div>

          <div v-else class="concern-empty-state">
            <div class="concern-empty-icon">▤</div>
            <h3>No concerns found</h3>
            <p>
              Your submitted concerns will appear here. You can submit a new concern whenever
              needed.
            </p>
            <button type="button" class="concern-primary-button" @click="showSubmitForm = true">
              Submit a Concern
            </button>
          </div>
        </section>

        <!-- TRACK CONCERN -->
        <section v-if="activeTab === 'track'" class="concern-tracking-section">
          <div class="concern-tracking-card">
            <div class="concern-tracking-icon">⌕</div>
            <h2>Track Your Concern</h2>

            <p>
              Enter the tracking code provided after submitting your concern. This also works for
              anonymous reports.
            </p>

            <div class="concern-tracking-input">
              <input
                v-model="trackingInput"
                placeholder="Example: CON-2026-0001"
                aria-label="Concern tracking code"
                @keyup.enter="trackAnonymousConcern"
              />

              <button type="button" class="concern-primary-button" @click="trackAnonymousConcern">
                Track
              </button>
            </div>

            <p v-if="trackingError" class="concern-error-message">
              {{ trackingError }}
            </p>
          </div>
        </section>
      </main>
    </div>

    <!-- FOOTER -->
    <footer class="concern-footer">
      <RouterLink to="/home" class="concern-footer-brand">
        <span class="concern-footer-mark">⌂</span>
        <strong>Home<span>link</span></strong>
      </RouterLink>

      <div class="concern-footer-center">
        <nav aria-label="Footer navigation">
          <RouterLink to="/home">Home</RouterLink>
          <RouterLink to="/facility">Services</RouterLink>
          <RouterLink to="/announcement">Announcements</RouterLink>
          <RouterLink to="/reportconcern">My Requests</RouterLink>
          <RouterLink to="/aboutme">Profile</RouterLink>
        </nav>

        <small>© 2026 HomeLink. All rights reserved.</small>
      </div>

      <div class="concern-social-links" aria-label="Social links">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="Email">✉</a>
      </div>
    </footer>

    <!-- SUBMIT CONCERN MODAL -->
    <div v-if="showSubmitForm" class="concern-modal-overlay" @click.self="closeSubmitForm">
      <section class="concern-modal" role="dialog" aria-modal="true">
        <header class="concern-modal-header">
          <div>
            <span class="concern-eyebrow">RESIDENT SERVICES</span>
            <h2>Submit a Concern</h2>
            <p>Provide the details of the issue you want to report.</p>
          </div>

          <button
            type="button"
            class="concern-close-button"
            aria-label="Close form"
            @click="closeSubmitForm"
          >
            ×
          </button>
        </header>

        <form @submit.prevent="submitConcern">
          <div class="concern-anonymous-option">
            <div>
              <strong>Submit anonymously</strong>
              <p>Your name will not be displayed with this report.</p>
            </div>

            <label class="concern-switch">
              <input v-model="isAnonymous" type="checkbox" />
              <span class="concern-switch-slider"></span>
            </label>
          </div>

          <div v-if="isAnonymous" class="concern-anonymous-notice">
            <strong>Anonymous submission enabled</strong>
            <p>
              Keep your tracking code safe. You will need it to check updates. This frontend demo
              does not provide secure anonymity until backend support is added.
            </p>
          </div>

          <div class="concern-form-group">
            <label>Concern Category <span>*</span></label>
            <select v-model="form.category" required>
              <option value="" disabled>Select a category</option>
              <option v-for="category in concernCategories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </div>

          <div class="concern-form-group">
            <label>Concern Title <span>*</span></label>
            <input
              v-model="form.title"
              placeholder="Enter a short title for your concern"
              maxlength="100"
              required
            />
          </div>

          <div class="concern-form-group">
            <label>Description <span>*</span></label>
            <textarea
              v-model="form.description"
              placeholder="Describe the issue in detail..."
              rows="5"
              required
            ></textarea>
          </div>

          <div class="concern-form-row">
            <div class="concern-form-group">
              <label>Location</label>
              <input v-model="form.location" placeholder="Where did it happen?" />
            </div>

            <div class="concern-form-group">
              <label>Date of Incident</label>
              <input v-model="form.dateTime" type="date" />
            </div>
          </div>

          <div class="concern-form-group">
            <label>Supporting Photo</label>

            <div class="concern-upload-box">
              <label v-if="!photoPreview" class="concern-upload-content">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  @change="handlePhotoUpload"
                />
                <span class="concern-upload-icon">＋</span>
                <strong>Upload a photo</strong>
                <small>PNG, JPG or JPEG • Maximum 5MB</small>
              </label>

              <div v-else class="concern-upload-preview">
                <img :src="photoPreview" alt="Concern attachment preview" />
                <strong>{{ uploadedPhoto?.name }}</strong>
                <button type="button" class="concern-remove-photo" @click="removePhoto">
                  Remove photo
                </button>
              </div>
            </div>
          </div>

          <div class="concern-modal-actions">
            <button type="button" class="concern-secondary-button" @click="closeSubmitForm">
              Cancel
            </button>
            <button type="submit" class="concern-primary-button">Submit Concern</button>
          </div>
        </form>
      </section>
    </div>

    <!-- CONCERN DETAILS MODAL -->
    <div
      v-if="showDetails && selectedConcern"
      class="concern-modal-overlay concern-details-overlay"
      @click.self="closeDetails"
    >
      <section class="concern-modal concern-details-modal" role="dialog" aria-modal="true">
        <header class="concern-modal-header">
          <div>
            <span class="concern-eyebrow">CONCERN TRACKING</span>
            <h2>{{ selectedConcern.title }}</h2>
            <p>{{ selectedConcern.trackingCode }}</p>
          </div>

          <button
            type="button"
            class="concern-close-button"
            aria-label="Close details"
            @click="closeDetails"
          >
            ×
          </button>
        </header>

        <div class="concern-details-status-row">
          <span class="concern-status-badge" :class="statusClass(selectedConcern.status)">
            {{ selectedConcern.status }}
          </span>
          <span class="concern-category">{{ selectedConcern.category }}</span>
        </div>

        <div class="concern-details-description">
          <h3>Concern Description</h3>
          <p>{{ selectedConcern.description }}</p>

          <div class="concern-details-meta">
            <span>Location: {{ selectedConcern.location }}</span>
            <span>Submitted: {{ formatDate(selectedConcern.createdAt) }}</span>
            <span> Reporter: {{ selectedConcern.isAnonymous ? 'Anonymous' : 'Resident' }} </span>
            <span v-if="selectedConcern.photoName">
              Attachment: {{ selectedConcern.photoName }}
            </span>
          </div>
        </div>

        <div class="concern-details-section">
          <h3>Concern Progress</h3>

          <div class="concern-progress-timeline">
            <div
              v-for="(step, index) in stepsFor(selectedConcern)"
              :key="`${step.label}-${index}`"
              class="concern-timeline-step"
              :class="{
                completed: step.completed,
                current: step.current,
              }"
            >
              <div class="concern-timeline-marker">
                <span v-if="step.completed">✓</span>
                <span v-else>{{ index + 1 }}</span>
              </div>

              <div class="concern-timeline-content">
                <strong>{{ step.label }}</strong>
                <p>{{ step.description }}</p>
                <small v-if="step.date">{{ formatDate(step.date) }}</small>
              </div>
            </div>
          </div>
        </div>

        <div class="concern-details-section">
          <h3>Updates from Administration</h3>

          <div v-if="selectedConcern.adminUpdates?.length" class="concern-admin-updates">
            <div
              v-for="(update, index) in selectedConcern.adminUpdates"
              :key="index"
              class="concern-admin-update"
            >
              <strong>{{ update.author || 'HomeLink Administration' }}</strong>
              <p>{{ update.message }}</p>
              <small>{{ formatDate(update.date) }}</small>
            </div>
          </div>

          <p v-else class="concern-muted-text">
            No additional updates from the administration yet.
          </p>
        </div>

        <div
          v-if="selectedConcern.status === 'Resolved'"
          class="concern-details-section concern-feedback-section"
        >
          <h3>Resolution Feedback</h3>

          <template v-if="!selectedConcern.feedback">
            <p>Has your concern been properly addressed?</p>

            <div class="concern-rating-options">
              <button
                v-for="rating in 5"
                :key="rating"
                type="button"
                :class="{ selected: feedback.rating >= rating }"
                :aria-label="`${rating} star rating`"
                @click="feedback.rating = rating"
              >
                ★
              </button>
            </div>

            <textarea
              v-model="feedback.comment"
              placeholder="Share your feedback (optional)..."
              rows="3"
            ></textarea>

            <button type="button" class="concern-primary-button" @click="submitFeedback">
              Submit Feedback
            </button>

            <button type="button" class="concern-reopen-button" @click="reopenConcern">
              The concern is not yet resolved
            </button>
          </template>

          <div v-else>
            <p class="concern-success-message">✓ Feedback submitted. Thank you!</p>
            <p class="concern-muted-text">Your rating: {{ selectedConcern.feedback.rating }}/5</p>
            <p v-if="selectedConcern.feedback.comment" class="concern-muted-text">
              "{{ selectedConcern.feedback.comment }}"
            </p>
          </div>
        </div>

        <div class="concern-modal-actions">
          <button type="button" class="concern-secondary-button" @click="closeDetails">
            Close
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
