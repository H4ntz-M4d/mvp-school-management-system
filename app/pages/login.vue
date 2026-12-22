<script setup lang="ts">
definePageMeta({ layout: false })
useHead({ title: 'Login' })

const { fetch: refreshSession } = useUserSession()
const notify = useNotify()

const state = reactive({ username: '', password: '' })
const loading = ref(false)

async function onSubmit() {
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: state })
    await refreshSession()
    await navigateTo('/')
  } catch (e) {
    notify.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4 bg-muted">
    <UCard class="w-full max-w-sm">
      <template #header>
        <div class="flex flex-col items-center gap-2 text-center">
          <UIcon
            name="i-lucide-school"
            class="size-10 text-primary"
          />
          <h1 class="text-xl font-semibold text-highlighted">
            SIAKAD Sekolah
          </h1>
          <p class="text-sm text-muted">
            Masuk untuk mengelola data sekolah
          </p>
        </div>
      </template>

      <UForm
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField
          label="Username"
          name="username"
          required
        >
          <UInput
            v-model="state.username"
            icon="i-lucide-user"
            class="w-full"
            autofocus
          />
        </UFormField>
        <UFormField
          label="Password"
          name="password"
          required
        >
          <UInput
            v-model="state.password"
            type="password"
            icon="i-lucide-lock"
            class="w-full"
          />
        </UFormField>
        <UButton
          type="submit"
          label="Masuk"
          block
          :loading="loading"
        />
      </UForm>

      <template #footer>
        <p class="text-xs text-muted text-center">
          Demo: <code>admin / admin123</code> · <code>budi / guru123</code>
        </p>
      </template>
    </UCard>
  </div>
</template>
