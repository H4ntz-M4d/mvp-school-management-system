/**
 * Ref yang disimpan di URL query, contoh: /students?q=ahmad&kelas=2
 *
 * - Nilai awal dibaca dari URL, jadi hasil pencarian tetap ada saat halaman di-refresh
 *   atau link-nya dibagikan.
 * - Perubahan ditulis ke URL setelah jeda (debounce), supaya tidak mengganti URL
 *   dan memanggil API di setiap ketikan.
 * - Nilai yang sama dengan `empty` dihapus dari URL agar URL tetap bersih.
 */
export function useQueryParam(name: string, options: { empty?: string, delay?: number } = {}) {
  const { empty = '', delay = 300 } = options
  const route = useRoute()
  const router = useRouter()

  function readUrl() {
    const value = route.query[name]
    return typeof value === 'string' ? value : empty
  }

  const value = ref(readUrl())

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(value, (val) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const trimmed = val.trim()
      router.replace({ query: { ...route.query, [name]: trimmed === empty ? undefined : trimmed } })
    }, delay)
  })

  // URL berubah dari luar (tombol back/forward, klik link) → isi input ikut berubah
  watch(() => route.query[name], () => {
    if (readUrl() !== value.value.trim()) value.value = readUrl()
  })

  return value
}
