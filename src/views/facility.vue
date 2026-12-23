<script setup>
import { useFacilitiesPage } from '../assets/script/facility.js'
import { onMounted, onActivated } from 'vue'
import '../assets/css/facility.css'

const resetPage = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant',
  })
}

onMounted(resetPage)
onActivated(resetPage)

const {
  activeModal,
  selectedFacility,
  requestList,
  timeSlots,
  selectedSlot,
  selectedDate,
  currentMonth,
  currentYear,
  purpose,
  eventName,
  dateNeeded,
  timeNeeded,
  venue,
  chairCount,
  tableCount,
  reason,
  customStart,
  customEnd,
  openRequest,
  closeRequest,
  selectSlot,
  previousMonth,
  nextMonth,
  submitRequest,
  formatDate,
  calendarDays,
  isSelectedDate,
  isToday,
  selectDate,
} = useFacilitiesPage()
</script>

<template>
  <div class="facilities-page facilities-layout">
    <!-- SIDEBAR + MAIN CONTENT -->
    <div class="facilities-content-wrapper">
      <!-- SIDEBAR -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="logo-house">
            <svg viewBox="0 0 64 64" fill="none">
              <path
                d="M8 29L32 8L56 29"
                stroke="#173F68"
                stroke-width="5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path d="M15 27V49H49V27" stroke="#173F68" stroke-width="5" />
              <path d="M25 49V35H39V49" stroke="#173F68" stroke-width="4" />
              <path
                d="M11 49C11 56 18 58 25 58C32 58 35 55 35 51"
                stroke="#F58220"
                stroke-width="4"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <div class="logo-text">
            <strong>Home<span>link</span></strong>
            <small>Find • Connect • Belong</small>
          </div>
        </div>

        <nav class="sidebar-navigation">
          <RouterLink to="/home" class="sidebar-link"><span>⌂</span> Home</RouterLink>
          <RouterLink to="/facility" class="sidebar-link active">
            <span>✎</span> Request Facilities
          </RouterLink>
          <RouterLink to="/bills" class="sidebar-link"><span>▣</span> Track Bills</RouterLink>
          <RouterLink to="/announcement" class="sidebar-link">
            <span>⚑</span> View Announcements
          </RouterLink>
          <RouterLink to="/reportconcern" class="sidebar-link">
            <span>▤</span> Report Concern
          </RouterLink>
          <RouterLink to="/aboutme" class="sidebar-link"><span>♙</span> About Me</RouterLink>
        </nav>

        <div class="sidebar-bottom">
          <RouterLink to="/settings" class="sidebar-link"><span>⚙</span> Settings</RouterLink>
          <a href="#" class="sidebar-link"><span>⇥</span> Log Out</a>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="facilities-main">
        <div class="page-heading">
          <h1>Request Facilities</h1>
          <p>Book time for the facilities you need.</p>
        </div>

        <section class="facility-section">
          <div class="section-title">
            <h2>Available Facilities</h2>
          </div>

          <div class="available-facility">
            <!-- BASKETBALL -->
            <div class="facility-item">
              <div class="facility-icon basketball-icon">
                <svg viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="21" stroke="white" stroke-width="1.7" />
                  <circle cx="24" cy="24" r="11" stroke="white" stroke-width="1.5" />
                  <path d="M3 24H45M24 3V45" stroke="white" stroke-width="1.5" />
                  <path
                    d="M8 8C17 16 17 32 8 40M40 8C31 16 31 32 40 40"
                    stroke="white"
                    stroke-width="1.5"
                  />
                </svg>
              </div>

              <div class="facility-details">
                <h3>Basketball Court</h3>
                <p>Reserve the court for your game or activity.</p>
              </div>

              <button class="request-button" @click="openRequest('basketball')">Request Now</button>
            </div>

            <!-- CHAIRS AND TABLES -->
            <div class="facility-item">
              <div class="facility-icon chairs-icon">
                <svg viewBox="0 0 48 48" fill="none">
                  <path
                    d="M15 9H33V25H15V9Z"
                    stroke="white"
                    stroke-width="2.5"
                    stroke-linejoin="round"
                  />
                  <path d="M12 25H36V31H12V25Z" stroke="white" stroke-width="2.5" />
                  <path
                    d="M16 31V42M32 31V42"
                    stroke="white"
                    stroke-width="2.5"
                    stroke-linecap="round"
                  />
                  <path d="M12 17H8V27M36 17H40V27" stroke="white" stroke-width="2.5" />
                </svg>
              </div>

              <div class="facility-details">
                <h3>Chairs &amp; Tables</h3>
                <p>Reserve tables &amp; chairs for your event or activity.</p>
              </div>

              <button class="request-button" @click="openRequest('chairs')">Request Now</button>
            </div>
          </div>
        </section>

        <section class="my-requests-section">
          <div class="requests-header">
            <h2>My Requests</h2>
            <button class="view-all-button">View All →</button>
          </div>

          <div class="request-list">
            <div v-for="request in requestList" :key="request.id" class="request-list-item">
              <div
                class="facility-icon small-icon"
                :class="request.type === 'basketball' ? 'basketball-icon' : 'chairs-icon'"
              >
                <span>{{ request.type === 'basketball' ? '◉' : '♜' }}</span>
              </div>

              <div class="request-info">
                <h3>{{ request.facility }}</h3>
                <p>{{ request.date }} • {{ request.time }}</p>
              </div>

              <span class="request-status" :class="request.status.toLowerCase()">
                {{ request.status }}
              </span>
            </div>

            <div v-if="requestList.length === 0" class="empty-requests">
              No facility requests yet.
            </div>
          </div>
        </section>
      </main>
    </div>

    <!-- FOOTER: normal document flow, below sidebar and main content -->
    <footer class="facilities-footer">
      <div class="footer-brand">
        <svg viewBox="0 0 64 64" fill="none">
          <path
            d="M8 29L32 8L56 29"
            stroke="#173F68"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M15 27V49H49V27" stroke="#173F68" stroke-width="5" />
          <path d="M25 49V35H39V49" stroke="#173F68" stroke-width="4" />
          <path
            d="M11 49C11 56 18 58 25 58C32 58 35 55 35 51"
            stroke="#F58220"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <div>
          <strong>Home<span>link</span></strong>
          <small>Find • Connect • Belong</small>
        </div>
      </div>

      <div class="footer-center">
        <nav>
          <RouterLink to="/home">Home</RouterLink>
          <RouterLink to="/facility">Services</RouterLink>
          <RouterLink to="/announcement">Announcements</RouterLink>
          <RouterLink to="/facility">My Requests</RouterLink>
          <RouterLink to="/aboutme">Profile</RouterLink>
        </nav>
        <p>© 2026 Homelink. All rights reserved.</p>
      </div>

      <div class="footer-socials">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="Twitter">♥</a>
      </div>
    </footer>

    <!-- SLIDE PANEL BACKDROP -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="closeRequest"></div>

    <!-- SLIDE PANEL -->
    <aside
      class="request-drawer"
      :class="{ 'drawer-open': activeModal }"
      :aria-hidden="!activeModal"
    >
      <div class="drawer-content" v-if="activeModal">
        <div class="drawer-header">
          <button class="back-button" @click="closeRequest" aria-label="Back">←</button>
          <h2>
            {{
              selectedFacility === 'basketball'
                ? 'Basketball Court Request'
                : 'Chairs & Tables Request'
            }}
          </h2>
          <button class="close-button" @click="closeRequest" aria-label="Close">×</button>
        </div>

        <!-- BASKETBALL FORM -->
        <div v-if="selectedFacility === 'basketball'" class="basketball-form">
          <h3>Available Time Slots</h3>

          <div class="time-slot-container">
            <button
              v-for="slot in timeSlots"
              :key="slot"
              class="time-slot"
              :class="{ selected: selectedSlot === slot }"
              @click="selectSlot(slot)"
            >
              {{ slot }}
            </button>

            <button
              class="time-slot customize-slot"
              :class="{ selected: selectedSlot === 'custom' }"
              @click="selectSlot('custom')"
            >
              CUSTOMIZE
            </button>
          </div>

          <div v-if="selectedSlot === 'custom'" class="custom-time-row">
            <div class="form-group">
              <label>Start Time</label>
              <input type="time" v-model="customStart" />
            </div>
            <div class="form-group">
              <label>End Time</label>
              <input type="time" v-model="customEnd" />
            </div>
          </div>

          <div class="basketball-details">
            <div class="calendar-column">
              <h3>Select Date &amp; Time</h3>
              <div class="calendar">
                <div class="calendar-header">
                  <button @click="previousMonth">‹</button>
                  <strong>{{ currentMonth }} {{ currentYear }}</strong>
                  <button @click="nextMonth">›</button>
                </div>

                <div class="calendar-weekdays">
                  <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span> <span>Thu</span
                  ><span>Fri</span><span>Sat</span>
                </div>

                <div class="calendar-days">
                  <button
                    v-for="(day, index) in calendarDays"
                    :key="index"
                    :disabled="!day"
                    :class="{ selected: isSelectedDate(day), today: isToday(day) }"
                    @click="selectDate(day)"
                  >
                    {{ day || '' }}
                  </button>
                </div>
              </div>
            </div>

            <div class="purpose-column">
              <h3>Purpose (Optional)</h3>
              <input
                type="text"
                v-model="purpose"
                placeholder="e.g. Friendly game practices etc..."
              />
            </div>
          </div>

          <button class="submit-request-button" @click="submitRequest">Submit Request</button>
        </div>

        <!-- CHAIRS AND TABLES FORM -->
        <div v-if="selectedFacility === 'chairs'" class="chairs-form-layout">
          <div class="chairs-form">
            <h3>New Request</h3>

            <div class="form-group full-width">
              <label>Event / Activity Name</label>
              <input
                type="text"
                v-model="eventName"
                placeholder="e.g. Community Event, Birthday Party, Meeting, etc."
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Date Needed</label>
                <input type="date" v-model="dateNeeded" />
              </div>
              <div class="form-group">
                <label>Time Needed</label>
                <input type="text" v-model="timeNeeded" placeholder="Enter time" />
              </div>
            </div>

            <div class="form-group full-width">
              <label>Venue / Location</label>
              <input
                type="text"
                v-model="venue"
                placeholder="e.g. Basketball Court, Clubhouse, Covered Court"
              />
            </div>

            <div class="form-row quantity-row">
              <div class="form-group">
                <label>Number of Chairs</label>
                <input type="number" min="0" v-model="chairCount" placeholder="e.g. 20" />
              </div>
              <div class="form-group">
                <label>Number of Tables</label>
                <input type="number" min="0" v-model="tableCount" placeholder="e.g. 5" />
              </div>
            </div>

            <div class="form-group full-width">
              <label>Purpose / Reason</label>
              <textarea
                v-model="reason"
                placeholder="Briefly describe the purpose of your request..."
                rows="3"
              ></textarea>
            </div>

            <button class="submit-request-button" @click="submitRequest">Submit Request</button>
          </div>

          <div class="guidelines-card">
            <h3>Guidelines &amp; Reminders</h3>
            <ul>
              <li>Request must be submitted at least 3 days before the event.</li>
              <li>Chairs and tables are for residents only.</li>
              <li>No additional fees for normal community events.</li>
              <li>Please ensure proper use and return of items after your event.</li>
            </ul>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>
