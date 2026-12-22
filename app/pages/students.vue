<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

useHead({ title: 'Siswa' })
const { isAdmin } = useAuth()
const notify = useNotify()

// Kata kunci & filter kelas disimpan di URL: /students?q=ahmad&kelas=2
const search = useQueryParam('q')
const classFilter = useQueryParam('kelas', { empty: 'semua', delay: 0 })

// URL berubah → useFetch otomatis memanggil ulang API dengan query baru
const route = useRoute()
const { data: students, refresh, status } = await useFetch('/api/students', {
  query: computed(() => ({ q: route.query.q, classId: route.query.kelas })),
  default: () => []
})
const { data: classrooms } = await useFetch('/api/classrooms', { default: () => [] })
type Student = (typeof students.value)[number]
type Status = 'AKTIF' | 'LULUS' | 'KELUAR'

const statusOptions = [
  { label: 'Aktif', value: 'AKTIF' },
  { label: 'Lulus', value: 'LULUS' },
  { label: 'Keluar', value: 'KELUAR' }
]
const statusColor = { AKTIF: 'success', LULUS: 'info', KELUAR: 'neutral' } as const

// value 0 = belum punya kelas
const classOptions = computed(() => [
  { label: '— Belum ada kelas —', value: 0 },
  ...classrooms.value.map(c => ({ label: c.name, value: c.id }))
])
// Nilai filter berupa string karena berasal dari URL
const filterOptions = computed(() => [
  { label: 'Semua kelas', value: 'semua' },
  ...classOptions.value.map(o => ({ label: o.label, value: String(o.value) }))
])

const columns: TableColumn<Student>[] = [
  { accessorKey: 'nis', header: 'NIS' },
  { accessorKey: 'name', header: 'Nama' },
  { id: 'class', header: 'Kelas' },
  { id: 'status', header: 'Status' },
  { id: 'actions', header: '' }
]

const formOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive<{ nis: string, name: string, status: Status, classId: number }>({ nis: '', name: '', status: 'AKTIF', classId: 0 })
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, { nis: '', name: '', status: 'AKTIF', classId: 0 })
  formOpen.value = true
}

function openEdit(s: Student) {
  editingId.value = s.id
  Object.assign(form, { nis: s.nis, name: s.name, status: s.status, classId: s.classId ?? 0 })
  formOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const body = { ...form, classId: form.classId || null }
    if (editingId.value) {
      await $fetch(`/api/students/${editingId.value}`, { method: 'PUT', body })
    } else {
      await $fetch('/api/students', { method: 'POST', body })
    }
    notify.success(editingId.value ? 'Data siswa diperbarui' : 'Siswa ditambahkan')
    formOpen.value = false
    await refresh()
  } catch (e) {
    notify.error(e)
  } finally {
    saving.value = false
  }
}

const deleteTarget = ref<Student | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

async function remove() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/students/${deleteTarget.value.id}`, { method: 'DELETE' })
    notify.success('Siswa dihapus')
    deleteOpen.value = false
    await refresh()
  } catch (e) {
    notify.error(e)
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <PageShell
    id="students"
    title="Siswa"
  >
    <template #actions>
      <UButton
        v-if="isAdmin"
        label="Tambah Siswa"
        icon="i-lucide-plus"
        @click="openCreate"
      />
    </template>

    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row gap-2">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Cari nama atau NIS..."
          class="w-full sm:w-72"
        />
        <USelect
          v-model="classFilter"
          :items="filterOptions"
          class="w-full sm:w-52"
        />
      </div>

      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <UTable
          :data="students"
          :columns="columns"
          :loading="status === 'pending'"
          :empty="search || classFilter !== 'semua' ? 'Tidak ada siswa yang cocok' : 'Belum ada data siswa'"
        >
          <template #class-cell="{ row }">
            <span v-if="row.original.class">{{ row.original.class.name }}</span>
            <span
              v-else
              class="text-dimmed"
            >-</span>
          </template>
          <template #status-cell="{ row }">
            <UBadge
              :label="statusOptions.find(o => o.value === row.original.status)?.label"
              :color="statusColor[row.original.status]"
              variant="subtle"
            />
          </template>
          <template #actions-cell="{ row }">
            <div
              v-if="isAdmin"
              class="flex justify-end gap-1"
            >
              <UButton
                icon="i-lucide-pencil"
                color="neutral"
                variant="ghost"
                aria-label="Ubah"
                @click="openEdit(row.original)"
              />
              <UButton
                icon="i-lucide-trash-2"
                color="error"
                variant="ghost"
                aria-label="Hapus"
                @click="deleteTarget = row.original; deleteOpen = true"
              />
            </div>
          </template>
        </UTable>
      </UCard>
    </div>

    <UModal
      v-model:open="formOpen"
      :title="editingId ? 'Ubah Siswa' : 'Tambah Siswa'"
    >
      <template #body>
        <UForm
          :state="form"
          class="space-y-4"
          @submit="save"
        >
          <UFormField
            label="NIS"
            name="nis"
            required
          >
            <UInput
              v-model="form.nis"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Nama Lengkap"
            name="name"
            required
          >
            <UInput
              v-model="form.name"
              class="w-full"
            />
          </UFormField>
          <div class="grid grid-cols-2 gap-4">
            <UFormField
              label="Kelas"
              name="classId"
            >
              <USelect
                v-model="form.classId"
                :items="classOptions"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Status"
              name="status"
            >
              <USelect
                v-model="form.status"
                :items="statusOptions"
                class="w-full"
              />
            </UFormField>
          </div>
          <div class="flex justify-end gap-2">
            <UButton
              label="Batal"
              color="neutral"
              variant="outline"
              @click="formOpen = false"
            />
            <UButton
              type="submit"
              label="Simpan"
              :loading="saving"
            />
          </div>
        </UForm>
      </template>
    </UModal>

    <DeleteModal
      v-model:open="deleteOpen"
      :description="`Siswa ${deleteTarget?.name} (${deleteTarget?.nis}) akan dihapus permanen.`"
      :loading="deleting"
      @confirm="remove"
    />
  </PageShell>
</template>
