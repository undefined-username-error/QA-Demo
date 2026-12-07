<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Log in | TechStore' })

const { login } = useAuth()
const route = useRoute()

const form = ref()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(true)
const loading = ref(false)
const error = ref('')

const demoAccounts = [
  {
    label: 'Customer',
    email: 'customer@techstore.dev',
    password: 'Customer123!',
    icon: 'mdi-account',
    color: 'secondary',
    testid: 'demo-customer',
  },
  {
    label: 'Admin',
    email: 'admin@techstore.dev',
    password: 'Admin123!',
    icon: 'mdi-shield-crown',
    color: 'accent',
    testid: 'demo-admin',
  },
  {
    label: 'Locked user',
    email: 'locked@techstore.dev',
    password: 'Locked123!',
    icon: 'mdi-lock',
    color: 'error',
    testid: 'demo-locked',
  },
]

const useAccount = (account: (typeof demoAccounts)[number]) => {
  email.value = account.email
  password.value = account.password
  error.value = ''
}

const submit = async () => {
  error.value = ''
  const { valid } = await form.value.validate()
  if (!valid) return
  loading.value = true
  try {
    const user = await login(email.value, password.value)
    const redirect =
      typeof route.query.redirect === 'string' ? route.query.redirect : user.role === 'admin' ? '/admin' : '/'
    await navigateTo(redirect)
  } catch (e) {
    error.value = apiErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-card class="pa-2" elevation="3" data-testid="login-card">
    <v-card-item>
      <v-card-title class="text-headline-small" data-testid="login-title">Welcome back</v-card-title>
      <v-card-subtitle>Log in to continue shopping</v-card-subtitle>
    </v-card-item>

    <v-card-text>
      <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        class="mb-4"
        closable
        data-testid="login-error"
        @click:close="error = ''"
      >
        {{ error }}
      </v-alert>

      <v-form ref="form" data-testid="login-form" @submit.prevent="submit">
        <v-text-field
          v-model="email"
          label="Email"
          type="email"
          autocomplete="username"
          prepend-inner-icon="mdi-email-outline"
          :rules="[required('Email'), validEmail]"
          class="mb-2"
          data-testid="login-email"
        />
        <v-text-field
          v-model="password"
          label="Password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          :rules="[required('Password')]"
          data-testid="login-password"
          @click:append-inner="showPassword = !showPassword"
        />
        <div class="d-flex align-center justify-space-between">
          <v-checkbox
            v-model="rememberMe"
            label="Remember me"
            hide-details
            density="compact"
            data-testid="login-remember"
          />
          <v-tooltip text="Password reset is not part of this demo" location="top">
            <template #activator="{ props }">
              <span
                v-bind="props"
                class="text-body-small text-primary"
                style="cursor: help"
                data-testid="forgot-password"
                >Forgot password?</span
              >
            </template>
          </v-tooltip>
        </div>
        <v-btn
          type="submit"
          color="primary"
          size="large"
          block
          class="mt-4"
          :loading="loading"
          data-testid="login-submit"
          >Log in</v-btn
        >
      </v-form>

      <div class="text-center text-body-medium mt-4">
        No account yet?
        <NuxtLink to="/register" class="text-primary" data-testid="register-link">Create one</NuxtLink>
      </div>
    </v-card-text>

    <v-divider />

    <v-card-text>
      <div class="text-label-large mb-2">Demo accounts</div>
      <p class="text-body-small text-medium-emphasis mb-3">Click an account to fill in the form.</p>
      <v-list density="compact" class="py-0" data-testid="demo-accounts">
        <v-list-item
          v-for="a in demoAccounts"
          :key="a.email"
          rounded="lg"
          :data-testid="a.testid"
          @click="useAccount(a)"
        >
          <template #prepend>
            <v-avatar :color="a.color" size="32"><v-icon :icon="a.icon" size="18" /></v-avatar>
          </template>
          <v-list-item-title>{{ a.label }}</v-list-item-title>
          <v-list-item-subtitle class="text-wrap" style="line-clamp: none; -webkit-line-clamp: unset">
            <code>{{ a.email }}</code> / <code>{{ a.password }}</code>
          </v-list-item-subtitle>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>
