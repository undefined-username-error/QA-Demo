<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Create account | TechStore' })

const { register } = useAuth()
const notify = useNotify()

const form = ref()
const model = reactive({ firstName: '', lastName: '', email: '', password: '', confirm: '' })
const acceptTerms = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

const passwordStrength = computed(() => {
  const p = model.password
  let score = 0
  if (p.length >= 8) score += 25
  if (/[A-Z]/.test(p)) score += 25
  if (/[0-9]/.test(p)) score += 25
  if (/[^A-Za-z0-9]/.test(p)) score += 25
  return score
})
const strengthColor = computed(() =>
  passwordStrength.value < 50 ? 'error' : passwordStrength.value < 100 ? 'warning' : 'success',
)

const submit = async () => {
  error.value = ''
  fieldErrors.value = {}
  const { valid } = await form.value.validate()
  if (!valid) return
  loading.value = true
  try {
    const { confirm: _confirm, ...body } = model
    await register(body)
    notify.success('Your account has been created')
    await navigateTo('/')
  } catch (e) {
    error.value = apiErrorMessage(e)
    fieldErrors.value = apiFieldErrors(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-card class="pa-2" elevation="3" data-testid="register-card">
    <v-card-item>
      <v-card-title class="text-headline-small">Create an account</v-card-title>
      <v-card-subtitle>It only takes a minute</v-card-subtitle>
    </v-card-item>
    <v-card-text>
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4" data-testid="register-error">{{ error }}</v-alert>
      <v-form ref="form" data-testid="register-form" @submit.prevent="submit">
        <v-row density="compact">
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="model.firstName"
              label="First name"
              :rules="[required('First name'), minLength(2, 'First name')]"
              :error-messages="fieldErrors.firstName"
              data-testid="register-first-name"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="model.lastName"
              label="Last name"
              :rules="[required('Last name'), minLength(2, 'Last name')]"
              :error-messages="fieldErrors.lastName"
              data-testid="register-last-name"
            />
          </v-col>
        </v-row>
        <v-text-field
          v-model="model.email"
          label="Email"
          type="email"
          :rules="[required('Email'), validEmail]"
          :error-messages="fieldErrors.email"
          data-testid="register-email"
        />
        <v-text-field
          v-model="model.password"
          label="Password"
          :type="showPassword ? 'text' : 'password'"
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          :rules="[strongPassword]"
          :error-messages="fieldErrors.password"
          hint="At least 8 characters, one uppercase letter and one number"
          persistent-hint
          data-testid="register-password"
          @click:append-inner="showPassword = !showPassword"
        />
        <v-progress-linear
          :model-value="passwordStrength"
          aria-label="Password strength"
          :color="strengthColor"
          height="6"
          rounded
          class="my-3"
          data-testid="password-strength"
        />
        <v-text-field
          v-model="model.confirm"
          label="Confirm password"
          :type="showPassword ? 'text' : 'password'"
          :rules="[required('Password confirmation'), (v: string) => v === model.password || 'Passwords do not match']"
          data-testid="register-confirm-password"
        />
        <v-checkbox
          v-model="acceptTerms"
          :rules="[(v: boolean) => v || 'You must accept the terms']"
          data-testid="register-terms"
        >
          <template #label>I accept the terms and conditions</template>
        </v-checkbox>
        <v-btn type="submit" color="primary" size="large" block :loading="loading" data-testid="register-submit"
          >Create account</v-btn
        >
      </v-form>
      <div class="text-center text-body-medium mt-4">
        Already have an account?
        <NuxtLink to="/login" class="text-primary" data-testid="login-link">Log in</NuxtLink>
      </div>
    </v-card-text>
  </v-card>
</template>
