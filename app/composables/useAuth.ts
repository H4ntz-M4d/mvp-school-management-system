export function useAuth() {
  const { user, clear } = useUserSession()
  const isAdmin = computed(() => user.value?.role === 'ADMIN')

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clear()
    await navigateTo('/login')
  }

  return { user, isAdmin, logout }
}
