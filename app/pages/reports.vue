<script setup lang="ts">
// Tiga laporan. Nama kelas tidak diulang per baris: memakai rowspan,
// sehingga satu kelas = satu sel yang membentang ke semua barisnya.
useHead({ title: 'Laporan' })

const tabs = [
  { label: 'Siswa per Kelas', value: 'students', icon: 'i-lucide-graduation-cap' },
  { label: 'Guru per Kelas', value: 'teachers', icon: 'i-lucide-user-round' },
  { label: 'Siswa & Wali Kelas', value: 'homeroom', icon: 'i-lucide-users' }
]
const active = ref('students')

const { data: r1 } = await useFetch('/api/reports/students-by-class', { default: () => [] })
const { data: r2 } = await useFetch('/api/reports/teachers-by-class', { default: () => [] })
const { data: r3 } = await useFetch('/api/reports/students-homeroom', { default: () => [] })

const span = (n: number) => Math.max(n, 1)

function print() {
  window.print()
}
</script>

<template>
  <PageShell
    id="reports"
    title="Laporan"
  >
    <template #actions>
      <UButton
        label="Cetak"
        icon="i-lucide-printer"
        color="neutral"
        variant="outline"
        @click="print"
      />
    </template>

    <div class="space-y-4">
      <UTabs
        v-model="active"
        :items="tabs"
        :content="false"
        class="print:hidden"
      />

      <!-- Laporan 1 -->
      <UCard
        v-if="active === 'students'"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <h3 class="font-semibold text-highlighted">
            Daftar Siswa Berdasarkan Kelas
          </h3>
        </template>
        <table class="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th>Kelas</th>
              <th class="w-12">
                No
              </th>
              <th>NIS</th>
              <th>Nama Siswa</th>
            </tr>
          </thead>
          <tbody>
            <template
              v-for="c in r1"
              :key="c.id"
            >
              <tr v-if="!c.students.length">
                <td class="border-r border-default bg-elevated/50 font-semibold text-highlighted">
                  {{ c.name }}
                </td>
                <td
                  colspan="3"
                  class="text-dimmed italic"
                >
                  Belum ada siswa aktif
                </td>
              </tr>
              <tr
                v-for="(s, i) in c.students"
                :key="s.id"
              >
                <td
                  v-if="i === 0"
                  :rowspan="span(c.students.length)"
                  class="border-r border-default bg-elevated/50 font-semibold text-highlighted"
                >
                  {{ c.name }}
                  <p class="text-xs font-normal text-muted">
                    {{ c.students.length }} siswa
                  </p>
                </td>
                <td>{{ i + 1 }}</td>
                <td>{{ s.nis }}</td>
                <td>{{ s.name }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </UCard>

      <!-- Laporan 2 -->
      <UCard
        v-if="active === 'teachers'"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <h3 class="font-semibold text-highlighted">
            Daftar Guru Berdasarkan Kelas
          </h3>
        </template>
        <table class="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th>Kelas</th>
              <th>NIP</th>
              <th>Nama Guru</th>
              <th>Mata Pelajaran</th>
            </tr>
          </thead>
          <tbody>
            <template
              v-for="c in r2"
              :key="c.id"
            >
              <tr v-if="!c.teachers.length">
                <td class="border-r border-default bg-elevated/50 font-semibold text-highlighted">
                  {{ c.name }}
                </td>
                <td
                  colspan="3"
                  class="text-dimmed italic"
                >
                  Belum ada guru pengajar
                </td>
              </tr>
              <tr
                v-for="(t, i) in c.teachers"
                :key="t.id"
              >
                <td
                  v-if="i === 0"
                  :rowspan="span(c.teachers.length)"
                  class="border-r border-default bg-elevated/50 font-semibold text-highlighted"
                >
                  {{ c.name }}
                </td>
                <td>{{ t.nip }}</td>
                <td>
                  {{ t.name }}
                  <UBadge
                    v-if="t.isHomeroom"
                    label="Wali Kelas"
                    size="sm"
                    variant="subtle"
                    class="ms-1"
                  />
                </td>
                <td>{{ t.subjects.join(', ') }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </UCard>

      <!-- Laporan 3 -->
      <UCard
        v-if="active === 'homeroom'"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <h3 class="font-semibold text-highlighted">
            Daftar Siswa, Kelas, dan Wali Kelas
          </h3>
        </template>
        <table class="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th>Kelas</th>
              <th>Wali Kelas</th>
              <th class="w-12">
                No
              </th>
              <th>NIS</th>
              <th>Nama Siswa</th>
            </tr>
          </thead>
          <tbody>
            <template
              v-for="c in r3"
              :key="c.id"
            >
              <tr v-if="!c.students.length">
                <td class="border-r border-default bg-elevated/50 font-semibold text-highlighted">
                  {{ c.name }}
                </td>
                <td>{{ c.homeroomTeacher?.name ?? '-' }}</td>
                <td
                  colspan="3"
                  class="text-dimmed italic"
                >
                  Belum ada siswa aktif
                </td>
              </tr>
              <tr
                v-for="(s, i) in c.students"
                :key="s.id"
              >
                <template v-if="i === 0">
                  <td
                    :rowspan="span(c.students.length)"
                    class="border-r border-default bg-elevated/50 font-semibold text-highlighted"
                  >
                    {{ c.name }}
                  </td>
                  <td :rowspan="span(c.students.length)">
                    <template v-if="c.homeroomTeacher">
                      {{ c.homeroomTeacher.name }}
                      <p class="text-xs text-muted">
                        NIP {{ c.homeroomTeacher.nip }}
                      </p>
                    </template>
                    <span
                      v-else
                      class="text-dimmed"
                    >Belum ditentukan</span>
                  </td>
                </template>
                <td>{{ i + 1 }}</td>
                <td>{{ s.nis }}</td>
                <td>{{ s.name }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </UCard>
    </div>
  </PageShell>
</template>

<style scoped>
/* Gaya tabel laporan (selector elemen, agar rowspan tetap rapi) */
th {
  text-align: left;
  font-weight: 600;
  padding: 0.75rem 1rem;
  color: var(--ui-text-highlighted);
  border-bottom: 1px solid var(--ui-border);
}
td {
  padding: 0.625rem 1rem;
  border-bottom: 1px solid var(--ui-border);
  vertical-align: top;
}
</style>
