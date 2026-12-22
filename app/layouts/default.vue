<script setup lang="ts">
import type { DropdownMenuItem, NavigationMenuItem } from '@nuxt/ui'

const { user, isAdmin, logout } = useAuth()

const links = computed<NavigationMenuItem[][]>(() => [[
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/' },
  { label: 'Siswa', icon: 'i-lucide-graduation-cap', to: '/students' },
  { label: 'Guru', icon: 'i-lucide-user-round', to: '/teachers' },
  { label: 'Kelas', icon: 'i-lucide-school', to: '/classrooms' },
  { label: 'Mata Pelajaran', icon: 'i-lucide-book-open', to: '/subjects' },
  { label: 'Jadwal Mengajar', icon: 'i-lucide-calendar-check', to: '/teachings' }
], [
  { label: 'Laporan', icon: 'i-lucide-file-text', to: '/reports' }
]])

const userMenu = computed<DropdownMenuItem[][]>(() => [[
  { label: user.value?.username ?? '', type: 'label' }
], [
  { label: 'Keluar', icon: 'i-lucide-log-out', color: 'error', onSelect: logout }
]])
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
      :default-size="18"
      :min-size="15"
      :ui="{ footer: 'border-t border-default' }"
    >
      <template #header="{ collapsed }">
        <div class="flex items-center gap-2 px-1">
          <UIcon
            name="i-lucide-school"
            class="size-6 text-primary shrink-0"
          />
          <span
            v-if="!collapsed"
            class="font-semibold text-highlighted"
          >SIAKAD Sekolah</span>
        </div>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[1]"
          orientation="vertical"
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <UDropdownMenu
          :items="userMenu"
          :content="{ align: 'center' }"
          class="w-full"
        >
          <UButton
            :avatar="{ alt: user?.name }"
            :label="collapsed ? undefined : user?.name"
            :trailing-icon="collapsed ? undefined : 'i-lucide-chevrons-up-down'"
            color="neutral"
            variant="ghost"
            block
            :square="collapsed"
          >
            <template
              v-if="!collapsed"
              #default
            >
              <div class="text-left min-w-0">
                <p class="truncate text-sm font-medium text-highlighted">
                  {{ user?.name }}
                </p>
                <p class="text-xs text-muted">
                  {{ isAdmin ? 'Admin' : 'Guru' }}
                </p>
              </div>
            </template>
          </UButton>
        </UDropdownMenu>
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
