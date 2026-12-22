// Menampilkan toast sukses/gagal. Pesan error diambil dari statusMessage API (createError di server).
export function useNotify() {
  const toast = useToast()

  function errorMessage(e: unknown) {
    const data = (e as { data?: { statusMessage?: string, message?: string, data?: { issues?: { message: string }[] } } })?.data
    return data?.data?.issues?.[0]?.message ?? data?.statusMessage ?? data?.message ?? 'Terjadi kesalahan'
  }

  return {
    success: (title: string) => toast.add({ title, color: 'success', icon: 'i-lucide-circle-check' }),
    error: (e: unknown) => toast.add({ title: 'Gagal', description: errorMessage(e), color: 'error', icon: 'i-lucide-circle-x' })
  }
}
