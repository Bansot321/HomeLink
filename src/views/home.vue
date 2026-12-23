<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

import {
  overviewStats,
  recentRequests,
  announcements,
  communityInfo,
  handleCommunityInfo,
} from '../assets/script/home.js'

import '../assets/css/home.css'

const router = useRouter()

const navbarElement = ref(null)
const showFloatingActions = ref(false)
const showActionMenu = ref(false)

let navbarObserver = null

const floatingActions = [
  {
    title: 'Reserve Facility',
    icon: '▦',
    route: '/facility',
  },
  {
    title: 'Track Bills',
    icon: '₱',
    route: '/bills',
  },
  {
    title: 'Announcements',
    icon: '♢',
    route: '/announcement',
  },
  {
    title: 'Report Concern',
    icon: '!',
    route: '/reportconcern',
  },
]

function navigateTo(route) {
  showActionMenu.value = false
  router.push(route)
}

onMounted(() => {
  if (!navbarElement.value) return

  navbarObserver = new IntersectionObserver(
    ([entry]) => {
      showFloatingActions.value = !entry.isIntersecting
    },
    {
      threshold: 0,
    },
  )

  navbarObserver.observe(navbarElement.value)
})

onBeforeUnmount(() => {
  if (navbarObserver) {
    navbarObserver.disconnect()
  }
})
</script>

<template>
  <div class="homelink-page">
    <!-- NAVIGATION BAR -->
    <header ref="navbarElement" class="navbar">
      <div class="nav-inner">
        <a href="#" class="brand">
          <div class="brand-icon">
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
              <path d="M21 19V10H29V13" stroke="#173F68" stroke-width="4" />
              <path
                d="M11 49C11 56 18 58 25 58C32 58 35 55 35 51"
                stroke="#F58220"
                stroke-width="4"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <div class="brand-text">
            <strong>Home<span>link</span></strong>
            <small>Find • Connect • Belong</small>
          </div>
        </a>

        <nav class="nav-links">
          <RouterLink to="/facility"> Facilities </RouterLink>
          <RouterLink to="/bills">Track Bills </RouterLink>
          <RouterLink to="/announcement">Announcement </RouterLink>
          <RouterLink to="/reportconcern">Report Concern </RouterLink>
        </nav>

        <RouterLink to="/aboutme" class="user-profile">
          <span class="user-name">Juan Dela Cruz</span>
          <div class="profile-avatar">J</div>
        </RouterLink>
      </div>
    </header>

    <main class="resident-dashboard">
      <!-- WELCOME CONTAINER -->
      <section class="welcome-section">
        <div class="welcome-content">
          <p class="welcome-eyebrow">RESIDENT DASHBOARD</p>

          <h1>Welcome back, Juan!</h1>

          <p class="welcome-description">
            Stay connected with your community. Here's a quick look at your account and the latest
            updates from HomeLink.
          </p>

          <div class="resident-location">
            <div class="location-icon">⌂</div>
            <div>
              <span>YOUR RESIDENCE</span>
              <strong>Block 3 <i>•</i> Lot 12</strong>
            </div>
          </div>
        </div>

        <div class="welcome-decoration">
          <div class="welcome-house">
            <svg viewBox="0 0 180 150" fill="none">
              <path
                d="M20 70L90 15L160 70"
                stroke="currentColor"
                stroke-width="9"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M38 65V132H142V65"
                stroke="currentColor"
                stroke-width="9"
                stroke-linejoin="round"
              />
              <path
                d="M72 132V91H108V132"
                stroke="currentColor"
                stroke-width="7"
                stroke-linejoin="round"
              />
              <path d="M50 83H67V100H50V83Z" fill="#F58220" />
              <path d="M113 83H130V100H113V83Z" fill="#F58220" />
            </svg>
          </div>
          <span class="decoration-circle circle-one"></span>
          <span class="decoration-circle circle-two"></span>
        </div>
      </section>

      <!-- OVERVIEW -->
      <section class="overview-section">
        <div class="section-heading">
          <div>
            <p class="section-eyebrow">YOUR ACCOUNT</p>
            <h2>My Overview</h2>
          </div>
          <span class="section-note">A quick look at your account</span>
        </div>

        <div class="overview-grid">
          <RouterLink
            v-for="stat in overviewStats"
            :key="stat.title"
            :to="stat.route"
            class="overview-card"
          >
            <div class="overview-card-top">
              <div class="overview-icon" :class="stat.color">
                {{ stat.icon }}
              </div>
              <span class="overview-arrow">↗</span>
            </div>

            <div class="overview-value">{{ stat.value }}</div>
            <h3>{{ stat.title }}</h3>
            <p>{{ stat.description }}</p>
          </RouterLink>
        </div>
      </section>

      <!-- TRANSACTIONS AND COMMUNITY UPDATES -->
      <section class="dashboard-content-grid">
        <!-- RECENT TRANSACTIONS -->
        <div class="dashboard-column">
          <div class="panel-heading">
            <div>
              <p class="section-eyebrow">YOUR TRANSACTIONS</p>
              <h2>My Recent Requests</h2>
            </div>

            <RouterLink to="/facility" class="view-all-link"> View All <span>→</span> </RouterLink>
          </div>

          <div v-if="recentRequests.length" class="requests-list">
            <div v-for="request in recentRequests" :key="request.id" class="request-item">
              <div class="request-icon" :class="request.iconColor">
                {{ request.icon }}
              </div>

              <div class="request-details">
                <h3>{{ request.title }}</h3>
                <p>{{ request.description }}</p>
                <span class="request-date">{{ request.date }}</span>
              </div>

              <span class="request-status" :class="request.statusColor">
                {{ request.status }}
              </span>
            </div>
          </div>

          <div v-else class="empty-state">
            <span>▤</span>
            <h3>No recent requests</h3>
            <p>Your submitted requests will appear here.</p>
            <RouterLink to="/facility">Submit a Request →</RouterLink>
          </div>
        </div>

        <!-- COMMUNITY UPDATES -->
        <div class="dashboard-column">
          <div class="panel-heading">
            <div>
              <p class="section-eyebrow">COMMUNITY UPDATES</p>
              <h2>Latest Announcements</h2>
            </div>

            <RouterLink to="/announcement" class="view-all-link">
              View All <span>→</span>
            </RouterLink>
          </div>

          <div v-if="announcements.length" class="announcement-list">
            <RouterLink
              v-for="announcement in announcements"
              :key="announcement.id"
              to="/announcement"
              class="announcement-item"
            >
              <div class="announcement-marker" :class="announcement.color">
                {{ announcement.icon }}
              </div>

              <div class="announcement-details">
                <div class="announcement-meta">
                  <span class="announcement-category" :class="announcement.color">
                    {{ announcement.category }}
                  </span>

                  <span class="announcement-date">
                    {{ announcement.date }}
                  </span>
                </div>

                <h3>{{ announcement.title }}</h3>
                <p>{{ announcement.description }}</p>
              </div>

              <span class="announcement-arrow">→</span>
            </RouterLink>
          </div>

          <div v-else class="empty-state">
            <span>♢</span>
            <h3>No announcements yet</h3>
            <p>New community updates will appear here.</p>
          </div>
        </div>
      </section>

      <!-- COMMUNITY INFORMATION -->
      <section class="community-section">
        <div class="section-heading">
          <div>
            <p class="section-eyebrow">EXPLORE HOMELINK</p>
            <h2>Community Information</h2>
          </div>

          <span class="section-note"> Helpful information about your community </span>
        </div>

        <div class="community-grid">
          <button
            v-for="info in communityInfo"
            :key="info.title"
            type="button"
            class="community-card"
            @click="handleCommunityInfo(info, router)"
          >
            <div class="community-icon" :class="info.color">
              {{ info.icon }}
            </div>

            <div class="community-card-content">
              <h3>{{ info.title }}</h3>
              <p>{{ info.description }}</p>
            </div>

            <span class="community-arrow">→</span>
          </button>
        </div>
      </section>
    </main>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="footer-main">
        <a href="#" class="brand footer-brand">
          <div class="brand-icon">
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

          <div class="brand-text">
            <strong>Home<span>link</span></strong>
            <small>Find • Connect • Belong</small>
          </div>
        </a>

        <nav class="footer-nav">
          <RouterLink to="/home">Home</RouterLink>
          <RouterLink to="/facility">Facilities</RouterLink>
          <RouterLink to="/announcement">Announcements</RouterLink>
          <RouterLink to="/aboutme">Profile</RouterLink>
        </nav>

        <div class="social-links">
          <a href="#" aria-label="Facebook">f</a>
          <a href="#" aria-label="Instagram">◎</a>
          <a href="#" aria-label="Twitter">♥</a>
        </div>
      </div>

      <p class="copyright">© 2026 Homelink. All rights reserved.</p>
    </footer>

    <!-- FLOATING QUICK ACTIONS -->
    <Transition name="bubble">
      <div v-if="showFloatingActions" class="floating-actions">
        <Transition name="action-menu">
          <div v-if="showActionMenu" class="floating-action-menu">
            <button
              v-for="action in floatingActions"
              :key="action.title"
              type="button"
              class="floating-action-item"
              @click="navigateTo(action.route)"
            >
              <span>{{ action.icon }}</span>
              {{ action.title }}
            </button>
          </div>
        </Transition>

        <button
          type="button"
          class="floating-main-button"
          :class="{ expanded: showActionMenu }"
          :aria-expanded="showActionMenu"
          aria-label="Toggle quick actions"
          @click="showActionMenu = !showActionMenu"
        >
          <span>{{ showActionMenu ? '×' : '＋' }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>
