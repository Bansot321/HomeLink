<template>
  <div class="signup-page">
    <div class="signup-container">
      <!-- LEFT SIDE -->
      <div class="left-section">
        <div class="logo">
          <div class="logo-house">⌂</div>
          <div class="logo-text">
            <h3>Home<span>link</span></h3>
            <small>YOUR HOME • YOUR COMMUNITY</small>
          </div>
        </div>

        <div class="welcome">
          <h2>Join Our Community</h2>
          <p>Create your account and be part of a safer, cleaner, and more connected subdivision</p>
        </div>

        <div class="features">
          <div class="feature">
            <div class="feature-icon blue">✎</div>
            <div>
              <strong>Request Facilities</strong>
              <small>and track your requests</small>
            </div>
          </div>

          <div class="feature">
            <div class="feature-icon green">▣</div>
            <div>
              <strong>Be informed</strong>
              <small>about your bills and community updates</small>
            </div>
          </div>

          <div class="feature">
            <div class="feature-icon orange">♧</div>
            <div>
              <strong>Stay updated</strong>
              <small>with the latest announcements</small>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT SIDE: SIGNUP FORM -->
      <div class="right-section">
        <h2>Create Account</h2>
        <p class="subtitle">Please fill your details to get started.</p>

        <form @submit.prevent="openHouseForm">
          <!-- FULL NAME -->
          <div class="form-group">
            <label>Full Name</label>

            <div class="input-box">
              <span>♟</span>
              <input type="text" v-model.trim="form.fullName" placeholder="Full Name" required />
            </div>
          </div>

          <!-- EMAIL -->
          <div class="form-group">
            <label>Email Address</label>

            <div class="input-box">
              <span>✉</span>
              <input type="email" v-model.trim="form.email" placeholder="Email Address" required />
            </div>
          </div>

          <!-- PHONE -->
          <div class="form-group">
            <label>Phone Number</label>

            <div class="input-box">
              <span>☎</span>
              <input type="tel" v-model.trim="form.phone" placeholder="Phone Number" required />
            </div>
          </div>

          <!-- PASSWORD -->
          <div class="form-group">
            <label>Password</label>

            <div class="input-box">
              <span>♙</span>
              <input
                type="password"
                v-model="form.password"
                placeholder="Password"
                minlength="6"
                required
              />
            </div>
          </div>

          <!-- CONFIRM PASSWORD -->
          <div class="form-group">
            <label>Confirm Password</label>

            <div class="input-box">
              <span>♙</span>
              <input
                type="password"
                v-model="form.confirmPassword"
                placeholder="Confirm Password"
                minlength="6"
                required
              />
            </div>
          </div>

          <!-- ERROR MESSAGE -->
          <p v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </p>

          <!-- TERMS -->
          <div class="terms">
            <input type="checkbox" v-model="form.agreed" required />

            <span>
              I agree to the
              <a href="#" @click.prevent>Terms and Conditions</a>
              and
              <a href="#" @click.prevent>Privacy Policy</a>
            </span>
          </div>

          <!-- SUBMIT -->
          <button type="submit" class="submit-btn" :disabled="isSubmitting">
            {{ isSubmitting ? 'Registering...' : 'Register' }}
          </button>
        </form>

        <p class="login-text">
          Already have an account?
          <RouterLink to="/login">Log In</RouterLink>
        </p>
      </div>
    </div>

    <!-- ================================= -->
    <!-- HOUSE INFORMATION POPUP -->
    <!-- ================================= -->

    <div v-if="showHouseModal" class="modal-overlay" @click.self="showHouseModal = false">
      <div class="house-modal">
        <div class="modal-heading">
          <div class="house-icon">⌂</div>

          <div>
            <h2>House Information</h2>
            <p>Enter your block and lot number to verify that you are a subdivision resident.</p>
          </div>
        </div>

        <form @submit.prevent="registerAccount">
          <!-- BLOCK NUMBER -->
          <div class="form-group">
            <label>Block #</label>

            <div class="input-box">
              <span>▦</span>
              <input type="text" v-model.trim="house.blockNumber" placeholder="e.g. 17" required />
            </div>
          </div>

          <!-- LOT NUMBER -->
          <div class="form-group">
            <label>Lot #</label>

            <div class="input-box">
              <span>⌖</span>
              <input type="text" v-model.trim="house.lotNumber" placeholder="e.g. 3" required />
            </div>
          </div>

          <!-- INFORMATION NOTE -->
          <div class="verification-note">
            <span>✓</span>

            <p>
              This will help us verify your house and give you access to community services for your
              specific area.
            </p>
          </div>

          <p v-if="houseError" class="error-message">
            {{ houseError }}
          </p>

          <!-- REGISTER BUTTON -->
          <button type="submit" class="submit-btn">Register</button>

          <button type="button" class="back-btn" @click="showHouseModal = false">Back</button>
        </form>
      </div>
    </div>

    <!-- ================================= -->
    <!-- SUCCESS POPUP -->
    <!-- ================================= -->

    <div v-if="showSuccess" class="modal-overlay">
      <div class="success-modal">
        <div class="success-icon">✓</div>

        <h2>Registration Successful!</h2>

        <p>
          {{ successMessage }}
          Welcome to HomeLink, {{ form.fullName }}!
        </p>

        <button class="submit-btn" @click="finishRegistration">Continue</button>
      </div>
    </div>
  </div>
</template>

<script src="../assets/script/register.js"></script>

<style src="../assets/css/register.css"></style>
