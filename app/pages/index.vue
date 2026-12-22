<script setup lang="ts">
useHead({ title: 'Dashboard' })
const { user, isAdmin } = useAuth()
const { data: stats } = await useFetch('/api/stats')

const cards = computed(() => [
  { label: 'Siswa Aktif', value: stats.value?.students ?? 0, icon: 'i-lucide-graduation-cap', to: '/students' },
  { label: 'Guru', value: stats.value?.teachers ?? 0, icon: 'i-lucide-user-round', to: '/teachers' },
  { label: 'Kelas', value: stats.value?.classrooms ?? 0, icon: 'i-lucide-school', to: '/classrooms' },
  { label: 'Mata Pelajaran', value: stats.value?.subjects ?? 0, icon: 'i-lucide-book-open', to: '/subjects' }
])
</script>

<template>
  <PageShell
    id="dashboard"
    title="Dashboard"
  >
    <div class="space-y-6">
      <div>
        <h2 class="text-lg font-semibold text-highlighted">
          Selamat datang, {{ user?.name }} 👋
        </h2>
        <p class="text-sm text-muted">
          Anda masuk sebagai <b>{{ isAdmin ? 'Admin' : 'Guru' }}</b>.
          {{ isAdmin ? 'Anda dapat mengelola seluruh data.' : 'Anda dapat melihat data dan laporan.' }}
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink
          v-for="card in cards"
          :key="card.label"
          :to="card.to"
        >
          <UCard class="hover:ring-primary transition">
            <div class="flex items-center gap-4">
              <div class="rounded-lg bg-primary/10 p-3">
                <UIcon
                  :name="card.icon"
                  class="size-6 text-primary"
                />
              </div>
              <div>
                <p class="text-sm text-muted">
                  {{ card.label }}
                </p>
                <p class="text-2xl font-semibold text-highlighted">
                  {{ card.value }}
                </p>
              </div>
            </div>
          </UCard>
        </NuxtLink>
      </div>

      <UCard>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p class="font-medium text-highlighted">
              Laporan
            </p>
            <p class="text-sm text-muted">
              Siswa per kelas, guru per kelas, serta siswa beserta wali kelasnya.
            </p>
          </div>
          <UButton
            to="/reports"
            label="Lihat laporan"
            trailing-icon="i-lucide-arrow-right"
          />
        </div>
      </UCard>
    </div>
  </PageShell>
</template>
