<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { residentProfile, recentActivities, getEntryPassQR } from '../assets/script/aboutme.js'
import '../assets/css/aboutme.css'

const router = useRouter()

const profile = ref({ ...residentProfile })
const activities = ref([...recentActivities])

const showEditModal = ref(false)
const showEntryPass = ref(false)
const showAllActivities = ref(false)

const qrCode = ref('')

const editForm = ref({
  fullName: profile.value.fullName,
  email: profile.value.email,
  phone: profile.value.phone,
  houseAddress: profile.value.houseAddress,
})

const displayedActivities = computed(() =>
  showAllActivities.value ? activities.value : activities.value.slice(0, 3),
)

onMounted(async () => {
  qrCode.value = await getEntryPassQR(profile.value.entryPassId)
})

function navigateTo(path) {
  router.push(path)
}

function openEditProfile() {
  editForm.value = {
    fullName: profile.value.fullName,
    email: profile.value.email,
    phone: profile.value.phone,
    houseAddress: profile.value.houseAddress,
  }

  showEditModal.value = true
}

function saveProfile() {
  profile.value = {
    ...profile.value,
    ...editForm.value,
  }

  showEditModal.value = false
}

function changeProfilePhoto(event) {
  const file = event.target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image.')
    return
  }

  profile.value.photo = URL.createObjectURL(file)
}

function toggleActivities() {
  showAllActivities.value = !showAllActivities.value
}

function openEntryPass() {
  showEntryPass.value = true
}

function closeEntryPass() {
  showEntryPass.value = false
}
</script>

<template>
  <div class="aboutme-page">
    <!-- CONTENT WRAPPER: SIDEBAR + MAIN -->
    <div class="about-content-wrapper">
      <!-- SIDEBAR -->
      <aside class="about-sidebar">
        <!-- LOGO -->
        <div class="about-sidebar-logo">
          <div class="about-logo-icon">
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

          <div class="about-logo-text">
            <strong>Home<span>link</span></strong>
            <small>Find · Connect · Belong</small>
          </div>
        </div>

        <!-- NAVIGATION -->
        <nav class="about-sidebar-nav">
          <RouterLink to="/home" class="about-nav-button"> <span>⌂</span> Home </RouterLink>

          <RouterLink to="/facility" class="about-nav-button">
            <span>✎</span> Request Facilities
          </RouterLink>

          <RouterLink to="/bills" class="about-nav-button"> <span>▣</span> Track Bills </RouterLink>

          <RouterLink to="/announcement" class="about-nav-button">
            <span>⚑</span> View Announcements
          </RouterLink>

          <RouterLink to="/reportconcern" class="about-nav-button">
            <span>▤</span> Report Concern
          </RouterLink>

          <RouterLink to="/aboutme" class="about-nav-button active">
            <span>♙</span> About Me
          </RouterLink>
        </nav>

        <!-- SIDEBAR BOTTOM -->
        <nav class="about-sidebar-bottom" aria-label="Account navigation">
          <RouterLink to="/settings" class="about-nav-button">
            <span class="nav-icon">⚙</span> Settings
          </RouterLink>

          <a href="#" class="about-nav-button"> <span class="nav-icon">⇥</span> Log Out </a>
        </nav>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="about-main">
        <div class="about-content">
          <!-- PAGE HEADER -->
          <header class="about-header">
            <h1>About Me</h1>
            <p>View and manage your personal information and subdivision details.</p>
          </header>

          <!-- TOP GRID -->
          <div class="about-top-grid">
            <!-- RESIDENT INFORMATION -->
            <section class="about-card resident-card">
              <div class="about-card-header resident-header">
                <span class="header-icon">♙</span>
                <h2>Resident Information</h2>

                <button class="edit-profile-button" @click="openEditProfile">Edit Profile</button>
              </div>

              <!-- PROFILE -->
              <div class="resident-profile">
                <div class="resident-photo-container">
                  <img :src="profile.photo" :alt="profile.fullName" class="resident-photo" />

                  <label class="photo-edit-button" title="Change photo">
                    📷
                    <input type="file" accept="image/*" hidden @change="changeProfilePhoto" />
                  </label>
                </div>

                <div class="resident-basic-info">
                  <h3>{{ profile.fullName }}</h3>

                  <span class="resident-role">
                    {{ profile.role }}
                  </span>

                  <p class="resident-email">
                    {{ profile.email }}
                  </p>

                  <p class="resident-phone">
                    {{ profile.phone }}
                  </p>
                </div>
              </div>

              <div class="resident-divider"></div>

              <!-- RESIDENT DETAILS -->
              <div class="resident-details-grid">
                <div class="resident-detail">
                  <span class="detail-icon">⌂</span>
                  <div>
                    <label>Block No.</label>
                    <p>{{ profile.blockNo }}</p>
                  </div>
                </div>

                <div class="resident-detail">
                  <span class="detail-icon">▣</span>
                  <div>
                    <label>Member since</label>
                    <p>{{ profile.memberSince }}</p>
                  </div>
                </div>

                <div class="resident-detail">
                  <span class="detail-icon">⌖</span>
                  <div>
                    <label>Lot No.</label>
                    <p>{{ profile.lotNo }}</p>
                  </div>
                </div>

                <div class="resident-detail">
                  <span class="detail-icon">♙</span>
                  <div>
                    <label>Resident Type</label>
                    <p>{{ profile.residentType }}</p>
                  </div>
                </div>

                <div class="resident-detail">
                  <span class="detail-icon">⌂</span>
                  <div>
                    <label>House Address</label>
                    <p>{{ profile.houseAddress }}</p>
                  </div>
                </div>

                <div class="resident-detail">
                  <span class="detail-icon status-check">✓</span>
                  <div>
                    <label>Status</label>
                    <p>{{ profile.status }}</p>
                  </div>
                </div>
              </div>
            </section>

            <!-- ENTRY PASS -->
            <section class="about-card entry-pass-card">
              <div class="qr-container">
                <img
                  v-if="qrCode"
                  :src="qrCode"
                  alt="Resident Entry Pass QR Code"
                  class="entry-qr"
                />

                <div v-else class="qr-loading">Generating QR...</div>
              </div>

              <h3>{{ profile.fullName }}</h3>

              <p class="entry-pass-block">Block {{ profile.blockNo }} · Lot {{ profile.lotNo }}</p>

              <button class="entry-pass-button" @click="openEntryPass">ENTRY PASS</button>
            </section>
          </div>

          <!-- RECENT ACTIVITY -->
          <section class="about-card recent-activity-card">
            <div class="about-card-header activity-header">
              <div class="activity-heading">
                <span class="header-icon">◷</span>
                <h2>Recent Activity</h2>
              </div>

              <button class="view-all-button" @click="toggleActivities">
                {{ showAllActivities ? 'Show Less ↑' : 'View All →' }}
              </button>
            </div>

            <div class="activity-list">
              <div v-for="activity in displayedActivities" :key="activity.id" class="activity-item">
                <div class="activity-icon" :class="activity.iconColor">
                  {{ activity.icon }}
                </div>

                <div class="activity-info">
                  <h3>{{ activity.title }}</h3>
                  <p>{{ activity.date }} · {{ activity.time }}</p>
                </div>

                <span class="activity-status" :class="activity.statusClass">
                  {{ activity.status }}
                </span>
              </div>

              <div v-if="displayedActivities.length === 0" class="empty-activity">
                No recent activity found.
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>

    <!-- FOOTER: OUTSIDE CONTENT WRAPPER -->
    <footer class="about-footer">
      <div class="about-footer-logo">
        <div class="footer-house-icon">
          <svg viewBox="0 0 64 64" fill="none">
            <path
              d="M8 29L32 8L56 29"
              stroke="#173F68"
              stroke-width="5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M15 25V52H49V25"
              stroke="#173F68"
              stroke-width="5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M25 52V36H39V52" stroke="#173F68" stroke-width="5" stroke-linejoin="round" />
            <path d="M32 15L48 30" stroke="#FF861A" stroke-width="5" stroke-linecap="round" />
          </svg>
        </div>

        <div>
          <strong>Home<span>link</span></strong>
          <small>Find · Connect · Belong</small>
        </div>
      </div>

      <div class="about-footer-center">
        <nav>
          <a href="#" @click.prevent="navigateTo('/')">Home</a>
          <a href="#" @click.prevent="navigateTo('/services')">Services</a>
          <a href="#" @click.prevent="navigateTo('/announcements')">Announcements</a>
          <a href="#" @click.prevent="navigateTo('/requests')">My Requests</a>
          <a href="#" @click.prevent="navigateTo('/profile')">Profile</a>
        </nav>

        <p>© 2026 Homelink. All rights reserved.</p>
      </div>

      <div class="about-socials">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="Twitter">♥</a>
      </div>
    </footer>

    <!-- EDIT PROFILE MODAL -->
    <div v-if="showEditModal" class="about-modal-overlay" @click.self="showEditModal = false">
      <div class="about-modal">
        <div class="about-modal-header">
          <h2>Edit Profile</h2>
          <button @click="showEditModal = false">×</button>
        </div>

        <form @submit.prevent="saveProfile">
          <label>Full Name</label>
          <input v-model="editForm.fullName" required />

          <label>Email</label>
          <input v-model="editForm.email" type="email" required />

          <label>Phone Number</label>
          <input v-model="editForm.phone" required />

          <label>House Address</label>
          <input v-model="editForm.houseAddress" required />

          <button type="submit" class="save-profile-button">Save Changes</button>
        </form>
      </div>
    </div>

    <!-- ENTRY PASS MODAL -->
    <div v-if="showEntryPass" class="about-modal-overlay" @click.self="closeEntryPass">
      <div class="about-modal entry-modal">
        <div class="about-modal-header">
          <h2>Resident Entry Pass</h2>
          <button @click="closeEntryPass">×</button>
        </div>

        <div class="modal-entry-content">
          <img v-if="qrCode" :src="qrCode" alt="Entry Pass QR Code" />

          <h3>{{ profile.fullName }}</h3>
          <p>Block {{ profile.blockNo }} · Lot {{ profile.lotNo }}</p>
          <p class="entry-status">{{ profile.status }}</p>
          <p class="entry-id">Pass ID: {{ profile.entryPassId }}</p>
        </div>

        <button class="save-profile-button" @click="closeEntryPass">Close</button>
      </div>
    </div>
  </div>
</template>
