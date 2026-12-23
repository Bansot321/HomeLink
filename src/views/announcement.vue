<template>
  <div class="homelink-page">
    <!-- SIDEBAR + MAIN CONTENT WRAPPER -->
    <div class="homelink-content-wrapper">
      <aside class="sidebar">
        <a class="brand" href="#" aria-label="HomeLink home">
          <div class="brand-mark">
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
          <span class="brand-copy">
            <strong>Home<span>link</span></strong>
            <small>Find • Connect • Belong</small>
          </span>
        </a>

        <nav class="announcements-nav">
          <RouterLink to="/home" class="announcement-nav-link"> <span>⌂</span> Home </RouterLink>

          <RouterLink to="/facility" class="announcement-nav-link">
            <span>✎</span> Request Facilities
          </RouterLink>

          <RouterLink to="/bills" class="announcement-nav-link">
            <span>▣</span> Track Bills
          </RouterLink>

          <RouterLink to="/announcement" class="announcement-nav-link active">
            <span>⚑</span> View Announcements
          </RouterLink>

          <RouterLink to="/reportconcern" class="announcement-nav-link">
            <span>▤</span> Report Concern
          </RouterLink>

          <RouterLink to="/aboutme" class="announcement-nav-link">
            <span>♙</span> About Me
          </RouterLink>
        </nav>

        <nav class="side-bottom" aria-label="Account navigation">
          <RouterLink to="/settings" class="announcement-nav-link">
            <span class="nav-icon">⚙</span>Settings
          </RouterLink>
          <a href="#" class="announcement-nav-link"> <span class="nav-icon">⇥</span>Log Out </a>
        </nav>
      </aside>

      <main class="main-content">
        <header class="page-heading">
          <div>
            <h1>View Announcements</h1>
            <p>Stay informed with the latest updates and events</p>
          </div>
          <div class="announcement-count">
            <strong>{{ filteredAnnouncements.length }}</strong>
            <span>
              {{ filteredAnnouncements.length === 1 ? 'announcement' : 'announcements' }}
            </span>
          </div>
        </header>

        <section class="announcement-tools" aria-label="Search and filter announcements">
          <label class="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search Announcement..."
              aria-label="Search announcements"
            />
            <button
              v-if="searchQuery"
              class="clear-search"
              type="button"
              @click="searchQuery = ''"
              aria-label="Clear search"
            >
              ×
            </button>
          </label>

          <div class="filter-tabs" role="group" aria-label="Filter by category">
            <button
              v-for="category in categories"
              :key="category"
              type="button"
              class="filter-tab"
              :class="{ selected: activeCategory === category }"
              :aria-pressed="activeCategory === category"
              @click="activeCategory = category"
            >
              {{ category }}
            </button>
          </div>
        </section>

        <section class="announcement-list" aria-label="Announcement list">
          <button
            v-for="announcement in filteredAnnouncements"
            :key="announcement.id"
            type="button"
            class="announcement-card"
            @click="openAnnouncement(announcement)"
          >
            <span class="announcement-icon" :class="`icon-${announcement.category.toLowerCase()}`">
              {{ categoryIcon(announcement.category) }}
            </span>

            <span class="announcement-summary">
              <span class="announcement-title">
                {{ announcement.title }}
              </span>
              <span class="announcement-description">
                {{ announcement.summary }}
              </span>
            </span>

            <span class="announcement-meta">
              <time :datetime="announcement.isoDate">
                {{ announcement.date }}
              </time>
              <span class="category-pill" :class="`pill-${announcement.category.toLowerCase()}`">
                {{ announcement.category }}
              </span>
              <span
                v-if="announcement.priority !== 'Normal'"
                class="priority-pill"
                :class="`priority-${announcement.priority.toLowerCase()}`"
              >
                {{ announcement.priority }}
              </span>
            </span>

            <span class="card-chevron" aria-hidden="true">›</span>
          </button>

          <div v-if="filteredAnnouncements.length === 0" class="empty-state">
            <span class="empty-icon">⌕</span>
            <h2>No announcements found</h2>
            <p>Try another search term or select a different category.</p>
            <button type="button" class="reset-button" @click="resetFilters">Clear filters</button>
          </div>
        </section>
      </main>
    </div>

    <!-- FOOTER: NORMAL FLEX CONTENT, NOT FIXED -->
    <footer class="site-footer">
      <a class="footer-brand" href="#">
        <span class="footer-brand-mark">⌂</span>
        <strong>Home<span>link</span></strong>
      </a>

      <div class="footer-center">
        <nav aria-label="Footer navigation">
          <a href="#">Home</a>
          <a href="#">Services</a>
          <a href="#">Announcements</a>
          <a href="#">My Requests</a>
          <a href="#">Profile</a>
        </nav>
        <small>© 2026 Homelink. All rights reserved.</small>
      </div>

      <div class="social-links" aria-label="Social links">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="Twitter">♥</a>
      </div>
    </footer>

    <!-- ANNOUNCEMENT DETAILS MODAL -->
    <Transition name="modal-fade">
      <div v-if="selectedAnnouncement" class="modal-backdrop" @click.self="closeAnnouncement">
        <section
          class="announcement-modal"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="`modal-title-${selectedAnnouncement.id}`"
        >
          <header class="modal-header">
            <div>
              <span class="modal-eyebrow"> HOMELINK COMMUNITY UPDATE </span>
              <h2>Announcement Details</h2>
            </div>
            <button
              class="modal-close"
              type="button"
              @click="closeAnnouncement"
              aria-label="Close announcement details"
            >
              ×
            </button>
          </header>

          <div class="modal-content">
            <div class="modal-labels">
              <span
                class="category-pill"
                :class="`pill-${selectedAnnouncement.category.toLowerCase()}`"
              >
                {{ selectedAnnouncement.category }}
              </span>
              <span
                class="priority-pill"
                :class="`priority-${selectedAnnouncement.priority.toLowerCase()}`"
              >
                {{ selectedAnnouncement.priority }} Priority
              </span>
            </div>

            <h3 :id="`modal-title-${selectedAnnouncement.id}`">
              {{ selectedAnnouncement.title }}
            </h3>

            <div class="modal-published">
              <span> Published by {{ selectedAnnouncement.author }} </span>
              <span>·</span>
              <time :datetime="selectedAnnouncement.isoDate">
                {{ selectedAnnouncement.date }}
              </time>
            </div>

            <div
              class="modal-illustration"
              :class="`illustration-${selectedAnnouncement.category.toLowerCase()}`"
            >
              <span>
                {{ categoryIcon(selectedAnnouncement.category) }}
              </span>
            </div>

            <div class="detail-copy">
              <h4>Announcement</h4>
              <p v-for="(paragraph, index) in selectedAnnouncement.details" :key="index">
                {{ paragraph }}
              </p>
            </div>

            <div
              v-if="selectedAnnouncement.eventDate || selectedAnnouncement.location"
              class="event-information"
            >
              <div v-if="selectedAnnouncement.eventDate">
                <span class="info-label">Schedule</span>
                <strong>{{ selectedAnnouncement.eventDate }}</strong>
              </div>

              <div v-if="selectedAnnouncement.location">
                <span class="info-label">Location</span>
                <strong>{{ selectedAnnouncement.location }}</strong>
              </div>
            </div>

            <div v-if="selectedAnnouncement.attachments?.length" class="attachment-section">
              <h4>Attachments</h4>
              <a
                v-for="file in selectedAnnouncement.attachments"
                :key="file.name"
                class="attachment-link"
                :href="file.url"
                target="_blank"
                rel="noopener"
              >
                <span class="attachment-file-icon">▤</span>
                <span>{{ file.name }}</span>
                <span class="download-label">Open ↗</span>
              </a>
            </div>

            <div class="posted-by">
              <span class="posted-avatar">HL</span>
              <span>
                <small>Posted by</small>
                <strong>{{ selectedAnnouncement.author }}</strong>
              </span>
            </div>
          </div>

          <footer class="modal-footer">
            <button type="button" class="modal-done" @click="closeAnnouncement">Close</button>
          </footer>
        </section>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import announcementData from '../assets/script/announcement.js'
import '../assets/css/announcement.css'

const announcements = ref(announcementData)
const categories = ['All', 'General', 'Event', 'Facilities', 'Trash']
const activeCategory = ref('All')
const searchQuery = ref('')
const selectedAnnouncement = ref(null)

const filteredAnnouncements = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return announcements.value.filter((item) => {
    const matchesCategory = activeCategory.value === 'All' || item.category === activeCategory.value

    const searchableText = [item.title, item.summary, item.category, item.author, ...item.details]
      .join(' ')
      .toLowerCase()

    return matchesCategory && (!query || searchableText.includes(query))
  })
})

onMounted(() => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant',
  })
})

function openAnnouncement(announcement) {
  selectedAnnouncement.value = announcement
  document.body.classList.add('modal-open')
}

function closeAnnouncement() {
  selectedAnnouncement.value = null
  document.body.classList.remove('modal-open')
}

function resetFilters() {
  activeCategory.value = 'All'
  searchQuery.value = ''
}

function categoryIcon(category) {
  const icons = {
    General: '☷',
    Event: '⚑',
    Facilities: '⌁',
    Trash: '▣',
  }

  return icons[category] || '•'
}

function handleEscape(event) {
  if (event.key === 'Escape' && selectedAnnouncement.value) {
    closeAnnouncement()
  }
}

document.addEventListener('keydown', handleEscape)

onBeforeUnmount(() => {
  document.body.classList.remove('modal-open')
  document.removeEventListener('keydown', handleEscape)
})
</script>
