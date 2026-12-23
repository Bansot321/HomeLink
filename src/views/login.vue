<template>
  <div class="signin-page">
    <div class="page-label">SIGN IN</div>

    <div class="signin-container">
      <!-- LEFT PANEL -->
      <div class="left-panel">
        <div class="branding">
          <div class="logo">
            <span class="logo-icon">⌂</span>
            <span class="logo-text"> Home<span>Link</span> </span>
          </div>

          <h3>
            A smarter and easier way
            <br />
            to manage your subdivision.
          </h3>

          <p>
            Stay connected, request services,
            <br />
            track bills, and keep your community
            <br />
            safe and informed.
          </p>
        </div>
      </div>

      <!-- RIGHT PANEL -->
      <div class="right-panel">
        <div class="login-card">
          <h2>Welcome Back!</h2>

          <p class="subtitle">Log in into your HomeLink account.</p>

          <form @submit.prevent="handleLogin">
            <!-- EMAIL -->
            <div class="input-group">
              <span class="input-icon">✉</span>

              <input type="email" v-model="email" placeholder="Email Address" required />
            </div>

            <!-- PASSWORD -->
            <div class="input-group">
              <span class="input-icon">♙</span>

              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                placeholder="Password"
                required
              />

              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>

            <!-- REMEMBER ME / FORGOT PASSWORD -->
            <div class="form-options">
              <label class="remember">
                <input type="checkbox" v-model="rememberMe" />
                <span>Remember me</span>
              </label>

              <a href="#" @click.prevent="goToForgotPassword"> Forgot password? </a>
            </div>

            <!-- LOGIN BUTTON -->
            <button type="submit" class="login-button" :disabled="isLoading">
              {{ isLoading ? 'Logging in...' : 'Log In' }}
            </button>
          </form>
          <p v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </p>

          <!-- DIVIDER -->
          <div class="divider">
            <span></span>
            <p>or</p>
            <span></span>
          </div>

          <!-- GOOGLE LOGIN -->
          <button type="button" class="google-button" @click="googleLogin">
            <span class="google-icon">G</span>
            Continue with Google
          </button>

          <!-- REGISTER -->
          <div class="signup-text">
            Don't have an account?

            <a href="#" @click.prevent="goToRegister"> Sign Up </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="../assets/script/login.js"></script>

<style src="../assets/css/login.css"></style>
