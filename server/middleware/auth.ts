// Semua endpoint /api wajib login, kecuali login & endpoint session bawaan nuxt-auth-utils.
const PUBLIC_API = ['/api/auth/login', '/api/_auth/session']

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  if (!path.startsWith('/api/') || PUBLIC_API.includes(path)) return
  await requireUserSession(event)
})
