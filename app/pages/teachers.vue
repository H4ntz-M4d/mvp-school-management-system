<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

useHead({ title: 'Guru' })
const { isAdmin } = useAuth()
const notify = useNotify()

// Kata kunci disimpan di URL: /teachers?q=budi
const search = useQueryParam('q')

// URL berubah → useFetch otomatis memanggil ulang API dengan query baru
const route = useRoute()
const { data: teachers, refresh, status } = await useFetch('/api/teachers', {
  query: computed(() => ({ q: route.query.q })),
  default: () => []
})
type Teacher = (typeof teachers.value)[number]

const columns: TableColumn<Teacher>[] = [
  { accessorKey: 'nip', header: 'NIP' },
  { accessorKey: 'name', header: 'Nama' },
  { id: 'homeroom', header: 'Wali Kelas' },
  { id: 'teachings', header: 'Mengajar di Kelas' },
  { id: 'account', header: 'Akun Login' },
  { id: 'actions', header: '' }
]

// Kelompokkan jadwal mengajar per kelas: "X IPA 1: Matematika, IPA"
function teachingSummary(t: Teacher) {
  const map = new Map<string, string[]>()
  for (const item of t.teachings) {
    map.set(item.class.name, [...(map.get(item.class.name) ?? []), item.subject.name])
  }
  return [...map.entries()].map(([cls, subjects]) => ({ cls, subjects: subjects.join(', ') }))
}

const formOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({ nip: '', name: '', username: '', password: '' })
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, { nip: '', name: '', username: '', password: '' })
  formOpen.value = true
}

function openEdit(t: Teacher) {
  editingId.value = t.id
  Object.assign(form, { nip: t.nip, name: t.name, username: t.user?.username ?? '', password: '' })
  formOpen.value = true
}

async function save() {
  saving.value = true
  try {
    if (editingId.value) {
      await $fetch(`/api/teachers/${editingId.value}`, { method: 'PUT', body: form })
    } else {
      await $fetch('/api/teachers', { method: 'POST', body: form })
    }
    notify.success(editingId.value ? 'Data guru diperbarui' : 'Guru ditambahkan')
    formOpen.value = false
    await refresh()
  } catch (e) {
    notify.error(e)
  } finally {
    saving.value = false
  }
}

const deleteTarget = ref<Teacher | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

async function remove() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/teachers/${deleteTarget.value.id}`, { method: 'DELETE' })
    notify.success('Guru dihapus')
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
    id="teachers"
    title="Guru"
  >
    <template #actions>
      <UButton
        v-if="isAdmin"
        label="Tambah Guru"
        icon="i-lucide-plus"
        @click="openCreate"
      />
    </template>

    <div class="space-y-4">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Cari nama atau NIP..."
        class="w-full sm:w-72"
      />

      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <UTable
          :data="teachers"
          :columns="columns"
          :loading="status === 'pending'"
          :empty="search ? 'Tidak ada guru yang cocok' : 'Belum ada data guru'"
        >
          <template #homeroom-cell="{ row }">
            <UBadge
              v-if="row.original.homeroomOf"
              :label="row.original.homeroomOf.name"
              variant="subtle"
            />
            <span
              v-else
              class="text-dimmed"
            >-</span>
          </template>
          <template #teachings-cell="{ row }">
            <div
              v-if="row.original.teachings.length"
              class="space-y-0.5 text-sm"
            >
              <p
                v-for="item in teachingSummary(row.original)"
                :key="item.cls"
              >
                <span class="font-medium text-highlighted">{{ item.cls }}</span>
                <span class="text-muted">: {{ item.subjects }}</span>
              </p>
            </div>
            <span
              v-else
              class="text-dimmed"
            >-</span>
          </template>
          <template #account-cell="{ row }">
            <code
              v-if="row.original.user"
              class="text-sm"
            >{{ row.original.user.username }}</code>
            <span
              v-else
              class="text-dimmed"
            >Tidak ada</span>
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
      :title="editingId ? 'Ubah Guru' : 'Tambah Guru'"
    >
      <template #body>
        <UForm
          :state="form"
          class="space-y-4"
          @submit="save"
        >
          <UFormField
            label="NIP"
            name="nip"
            required
          >
            <UInput
              v-model="form.nip"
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
          <USeparator label="Akun login (opsional)" />
          <UFormField
            label="Username"
            name="username"
          >
            <UInput
              v-model="form.username"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Password"
            name="password"
            :help="editingId ? 'Kosongkan jika tidak ingin mengubah password' : 'Minimal 6 karakter'"
          >
            <UInput
              v-model="form.password"
              type="password"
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
      :description="`Guru ${deleteTarget?.name} beserta akun login dan jadwal mengajarnya akan dihapus.`"
      :loading="deleting"
      @confirm="remove"
    />
  </PageShell>
</template>
