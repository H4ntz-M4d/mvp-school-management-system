<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

useHead({ title: 'Mata Pelajaran' })
const { isAdmin } = useAuth()
const notify = useNotify()

const { data: subjects, refresh, status } = await useFetch('/api/subjects', { default: () => [] })
type Subject = (typeof subjects.value)[number]

const columns: TableColumn<Subject>[] = [
  { accessorKey: 'code', header: 'Kode' },
  { accessorKey: 'name', header: 'Mata Pelajaran' },
  { id: 'used', header: 'Dipakai di' },
  { id: 'actions', header: '' }
]

const formOpen = ref(false)
const form = reactive({ code: '', name: '' })
const saving = ref(false)

async function save() {
  saving.value = true
  try {
    await $fetch('/api/subjects', { method: 'POST', body: form })
    notify.success('Mata pelajaran ditambahkan')
    formOpen.value = false
    Object.assign(form, { code: '', name: '' })
    await refresh()
  } catch (e) {
    notify.error(e)
  } finally {
    saving.value = false
  }
}

const deleteTarget = ref<Subject | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

async function remove() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/subjects/${deleteTarget.value.id}`, { method: 'DELETE' })
    notify.success('Mata pelajaran dihapus')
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
    id="subjects"
    title="Mata Pelajaran"
  >
    <template #actions>
      <UButton
        v-if="isAdmin"
        label="Tambah Mapel"
        icon="i-lucide-plus"
        @click="formOpen = true"
      />
    </template>

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <UTable
        :data="subjects"
        :columns="columns"
        :loading="status === 'pending'"
        empty="Belum ada mata pelajaran"
      >
        <template #code-cell="{ row }">
          <UBadge
            :label="row.original.code"
            variant="subtle"
          />
        </template>
        <template #used-cell="{ row }">
          <span class="text-muted">{{ row.original._count.teachings }} jadwal mengajar</span>
        </template>
        <template #actions-cell="{ row }">
          <div
            v-if="isAdmin"
            class="flex justify-end"
          >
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

    <UModal
      v-model:open="formOpen"
      title="Tambah Mata Pelajaran"
    >
      <template #body>
        <UForm
          :state="form"
          class="space-y-4"
          @submit="save"
        >
          <UFormField
            label="Kode"
            name="code"
            required
          >
            <UInput
              v-model="form.code"
              placeholder="contoh: MTK"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Nama"
            name="name"
            required
          >
            <UInput
              v-model="form.name"
              placeholder="contoh: Matematika"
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
      :description="`Mata pelajaran ${deleteTarget?.name} akan dihapus. Mapel yang masih dipakai di jadwal tidak dapat dihapus.`"
      :loading="deleting"
      @confirm="remove"
    />
  </PageShell>
</template>
