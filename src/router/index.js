import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/register.vue'),
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('../views/home.vue'),
    },
    {
      path: '/facility',
      name: 'facility',
      component: () => import('../views/facility.vue'),
    },
    {
      path: '/bills',
      name: 'bills',
      component: () => import('../views/bills.vue'),
    },
    {
      path: '/announcement',
      name: 'announcement',
      component: () => import('../views/announcement.vue'),
    },
    {
      path: '/reportconcern',
      name: 'reportconcern',
      component: () => import('../views/reportconcern.vue'),
    },
    {
      path: '/aboutme',
      name: 'aboutme',
      component: () => import('../views/aboutme.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../views/settings.vue'),
    },
    {
      path: '/admin/login',
      name: 'adminlogin',
      component: () => import('../views/admin/adminlogin.vue'),
    },
    {
      path: '/admin/dashboard',
      name: 'admindashboard',
      component: () => import('../views/admin/admindashboard.vue'),
    },
    {
      path: '/admin/residents',
      name: 'residentmanagement',
      component: () => import('../views/admin/residentmanagement.vue'),
    },
    {
      path: '/admin/facilities',
      name: 'facilitymanagement',
      component: () => import('../views/admin/facilitymanagement.vue'),
    },
    {
      path: '/admin/reservations',
      name: 'reservations',
      component: () => import('../views/admin/reservationmanagement.vue'),
    },
    {
      path: '/admin/announcements',
      name: 'adminannouncements',
      component: () => import('../views/admin/announcement.vue'),
    },
    {
      path: '/admin/billing',
      name: 'adminbilling',
      component: () => import('../views/admin/billing.vue'),
    },
    {
      path: '/admin/concerns',
      name: 'adminconcerns',
      component: () => import('../views/admin/concern.vue'),
    },
    {
      path: '/admin/reports',
      name: 'adminreports',
      component: () => import('../views/admin/reports.vue'),
    },
    {
      path: '/admin/accounts',
      name: 'adminaccounts',
      component: () => import('../views/admin/accounts.vue'),
    },
    {
      path: '/admin/activity-logs',
      name: 'adminactivitylogs',
      component: () => import('../views/admin/activitylogs.vue'),
    },
    {
      path: '/admin/settings',
      name: 'adminsettings',
      component: () => import('../views/admin/settings.vue'),
    },
  ],
})

export default router
