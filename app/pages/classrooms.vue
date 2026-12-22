<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

useHead({ title: 'Kelas' })
const { isAdmin } = useAuth()
const notify = useNotify()

const { data: classrooms, refresh, status } = await useFetch('/api/classrooms', { default: () => [] })
const { data: teachers } = await useFetch('/api/teachers', { default: () => [] })

type Classroom = (typeof classrooms.value)[number]

const columns: TableColumn<Classroom>[] = [
  { accessorKey: 'name', header: 'Nama Kelas' },
  { id: 'homeroom', header: 'Wali Kelas' },
  { id: 'students', header: 'Siswa Aktif' },
  { id: 'actions', header: '' }
]

// value 0 = tanpa wali kelas
const teacherOptions = computed(() => [
  { label: '— Tanpa wali kelas —', value: 0 },
  ...teachers.value.map(t => ({ label: `${t.name} (${t.nip})`, value: t.id }))
])

// Form tambah/ubah
const formOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({ name: '', homeroomTeacherId: 0 })
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', homeroomTeacherId: 0 })
  formOpen.value = true
}

function openEdit(c: Classroom) {
  editingId.value = c.id
  Object.assign(form, { name: c.name, homeroomTeacherId: c.homeroomTeacherId ?? 0 })
  formOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const body = { name: form.name, homeroomTeacherId: form.homeroomTeacherId || null }
    if (editingId.value) {
      await $fetch(`/api/classrooms/${editingId.value}`, { method: 'PUT', body })
    } else {
      await $fetch('/api/classrooms', { method: 'POST', body })
    }
    notify.success(editingId.value ? 'Kelas diperbarui' : 'Kelas ditambahkan')
    formOpen.value = false
    await refresh()
  } catch (e) {
    notify.error(e)
  } finally {
    saving.value = false
  }
}

// Hapus
const deleteTarget = ref<Classroom | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

function askDelete(c: Classroom) {
  deleteTarget.value = c
  deleteOpen.value = true
}

async function remove() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/classrooms/${deleteTarget.value.id}`, { method: 'DELETE' })
    notify.success('Kelas dihapus')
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
    id="classrooms"
    title="Kelas"
  >
    <template #actions>
      <UButton
        v-if="isAdmin"
        label="Tambah Kelas"
        icon="i-lucide-plus"
        @click="openCreate"
      />
    </template>

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <UTable
        :data="classrooms"
        :columns="columns"
        :loading="status === 'pending'"
        empty="Belum ada data kelas"
      >
        <template #homeroom-cell="{ row }">
          <span v-if="row.original.homeroomTeacher">{{ row.original.homeroomTeacher.name }}</span>
          <span
            v-else
            class="text-dimmed"
          >Belum ditentukan</span>
        </template>
        <template #students-cell="{ row }">
          <UBadge
            :label="`${row.original._count.students} siswa`"
            color="neutral"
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
              @click="askDelete(row.original)"
            />
          </div>
        </template>
      </UTable>
    </UCard>

    <UModal
      v-model:open="formOpen"
      :title="editingId ? 'Ubah Kelas' : 'Tambah Kelas'"
    >
      <template #body>
        <UForm
          :state="form"
          class="space-y-4"
          @submit="save"
        >
          <UFormField
            label="Nama Kelas"
            name="name"
            required
          >
            <UInput
              v-model="form.name"
              placeholder="contoh: X IPA 1"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Wali Kelas"
            name="homeroomTeacherId"
            help="Satu guru hanya dapat menjadi wali di satu kelas"
          >
            <USelect
              v-model="form.homeroomTeacherId"
              :items="teacherOptions"
              class="w-full"
            />
          </UFormField>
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
      :description="`Kelas ${deleteTarget?.name} akan dihapus. Kelas yang masih memiliki siswa aktif tidak dapat dihapus.`"
      :loading="deleting"
      @confirm="remove"
    />
  </PageShell>
</template>
