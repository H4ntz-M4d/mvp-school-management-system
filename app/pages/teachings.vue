<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

useHead({ title: 'Jadwal Mengajar' })
const { isAdmin } = useAuth()
const notify = useNotify()

const { data: teachings, refresh, status } = await useFetch('/api/teachings', { default: () => [] })
const { data: classrooms } = await useFetch('/api/classrooms', { default: () => [] })
const { data: subjects } = await useFetch('/api/subjects', { default: () => [] })
const { data: teachers } = await useFetch('/api/teachers', { default: () => [] })
type Teaching = (typeof teachings.value)[number]

const columns: TableColumn<Teaching>[] = [
  { id: 'class', header: 'Kelas' },
  { id: 'subject', header: 'Mata Pelajaran' },
  { id: 'teacher', header: 'Guru Pengajar' },
  { id: 'actions', header: '' }
]

const classOptions = computed(() => classrooms.value.map(c => ({ label: c.name, value: c.id })))
const subjectOptions = computed(() => subjects.value.map(s => ({ label: `${s.code} - ${s.name}`, value: s.id })))
const teacherOptions = computed(() => teachers.value.map(t => ({ label: t.name, value: t.id })))

const formOpen = ref(false)
const form = reactive<{ classId?: number, subjectId?: number, teacherId?: number }>({})
const saving = ref(false)

function openCreate() {
  Object.assign(form, { classId: undefined, subjectId: undefined, teacherId: undefined })
  formOpen.value = true
}

async function save() {
  saving.value = true
  try {
    await $fetch('/api/teachings', { method: 'POST', body: form })
    notify.success('Jadwal mengajar ditambahkan')
    formOpen.value = false
    await refresh()
  } catch (e) {
    notify.error(e)
  } finally {
    saving.value = false
  }
}

const deleteTarget = ref<Teaching | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

async function remove() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/teachings/${deleteTarget.value.classId}/${deleteTarget.value.subjectId}`, { method: 'DELETE' })
    notify.success('Jadwal mengajar dihapus')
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
    id="teachings"
    title="Jadwal Mengajar"
  >
    <template #actions>
      <UButton
        v-if="isAdmin"
        label="Tambah Jadwal"
        icon="i-lucide-plus"
        @click="openCreate"
      />
    </template>

    <div class="space-y-4">
      <UAlert
        icon="i-lucide-info"
        variant="subtle"
        description="Satu guru dapat mengajar di beberapa kelas. Di setiap kelas, satu mata pelajaran hanya diajar oleh satu guru."
      />

      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <UTable
          :data="teachings"
          :columns="columns"
          :loading="status === 'pending'"
          empty="Belum ada jadwal mengajar"
        >
          <template #class-cell="{ row }">
            <span class="font-medium text-highlighted">{{ row.original.class.name }}</span>
          </template>
          <template #subject-cell="{ row }">
            {{ row.original.subject.name }}
          </template>
          <template #teacher-cell="{ row }">
            {{ row.original.teacher.name }}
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
    </div>

    <UModal
      v-model:open="formOpen"
      title="Tambah Jadwal Mengajar"
    >
      <template #body>
        <UForm
          :state="form"
          class="space-y-4"
          @submit="save"
        >
          <UFormField
            label="Kelas"
            name="classId"
            required
          >
            <USelect
              v-model="form.classId"
              :items="classOptions"
              placeholder="Pilih kelas"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Mata Pelajaran"
            name="subjectId"
            required
          >
            <USelect
              v-model="form.subjectId"
              :items="subjectOptions"
              placeholder="Pilih mata pelajaran"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Guru"
            name="teacherId"
            required
          >
            <USelect
              v-model="form.teacherId"
              :items="teacherOptions"
              placeholder="Pilih guru"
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
      :description="`Jadwal ${deleteTarget?.subject.name} di kelas ${deleteTarget?.class.name} akan dihapus.`"
      :loading="deleting"
      @confirm="remove"
    />
  </PageShell>
</template>
