<script setup>
import { useAdminLogin } from '../../assets/script/admin/adminlogin.js'
import '../../assets/css/admin/adminlogin.css'

const {
  email,
  password,
  showPassword,
  rememberMe,
  errorMessage,
  togglePassword,
  login,
  goToResidentPortal,
} = useAdminLogin()
</script>

<template>
  <div class="admin-login-page">
    <!-- LEFT BRANDING PANEL -->
    <section class="admin-login-brand">
      <div class="admin-login-brand-content">
        <div class="admin-login-logo">
          <div class="admin-login-logo-icon">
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
              <path d="M43 12H51V23" stroke="#163F68" stroke-width="5" stroke-linecap="round" />
              <path d="M32 15L48 30" stroke="#FF861A" stroke-width="5" stroke-linecap="round" />
            </svg>
          </div>

          <div>
            <strong>Home<span>link</span></strong>
            <small>Find · Connect · Belong</small>
          </div>
        </div>

        <div class="admin-login-brand-message">
          <span class="admin-brand-tag">ADMINISTRATION PORTAL</span>

          <h1>
            Manage your community.
            <span>Make it better.</span>
          </h1>

          <p>
            A centralized workspace for managing residents, facilities, payments, reservations, and
            community activities.
          </p>
        </div>

        <div class="admin-login-brand-illustration">
          <div class="admin-illustration-circle"></div>

          <div class="admin-illustration-building building-one">
            <div class="building-windows"></div>
          </div>

          <div class="admin-illustration-building building-two">
            <div class="building-windows"></div>
          </div>

          <div class="admin-illustration-house">
            <div class="illustration-roof"></div>
            <div class="illustration-house-body">
              <div class="illustration-window"></div>
              <div class="illustration-door"></div>
            </div>
          </div>

          <div class="admin-illustration-ground"></div>
        </div>

        <div class="admin-login-brand-footer">
          <span>© 2026 HomeLink</span>
          <span>Subdivision Management System</span>
        </div>
      </div>
    </section>

    <!-- RIGHT LOGIN PANEL -->
    <section class="admin-login-form-section">
      <div class="admin-login-form-container">
        <div class="admin-login-mobile-logo">
          <strong>Home<span>link</span></strong>
        </div>

        <div class="admin-login-heading">
          <!-- <span class="admin-login-icon">⌑</span> -->
          <p class="admin-login-eyebrow">WELCOME BACK</p>
          <h2>Admin Sign In</h2>
          <p>Enter your account details to access the administration dashboard.</p>
        </div>

        <form class="admin-login-form" @submit.prevent="login">
          <div class="admin-login-field">
            <label for="admin-email">Email Address</label>

            <div class="admin-login-input-wrapper">
              <span class="admin-input-icon">✉</span>

              <input
                id="admin-email"
                v-model="email"
                type="email"
                placeholder="Enter your admin email"
                autocomplete="username"
                required
              />
            </div>
          </div>

          <div class="admin-login-field">
            <label for="admin-password">Password</label>

            <div class="admin-login-input-wrapper">
              <span class="admin-input-icon">♙</span>

              <input
                id="admin-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              />

              <button type="button" class="admin-password-toggle" @click="togglePassword">
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
          </div>

          <div class="admin-login-options">
            <label class="admin-remember">
              <input v-model="rememberMe" type="checkbox" />
              <span>Remember me</span>
            </label>

            <span class="admin-demo-label">Static Demo</span>
          </div>

          <p v-if="errorMessage" class="admin-login-error">
            {{ errorMessage }}
          </p>

          <button type="submit" class="admin-login-submit">
            Sign In to Dashboard
            <span>→</span>
          </button>
        </form>

        <div class="admin-login-divider">
          <span>ADMINISTRATOR ACCESS</span>
        </div>

        <div class="admin-login-security-note">
          <span>♢</span>
          <p>
            This is a front-end demonstration. Secure administrator authentication will be added
            later.
          </p>
        </div>

        <button class="admin-back-to-resident" @click="goToResidentPortal">
          ← Back to Resident Portal
        </button>

        <p class="admin-login-copyright">© 2026 HomeLink. All rights reserved.</p>
      </div>
    </section>
  </div>
</template>
