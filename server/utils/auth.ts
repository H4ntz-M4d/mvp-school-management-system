import type { H3Event } from 'h3'

// Hanya ADMIN yang boleh menambah, mengubah, dan menghapus data.
export async function requireAdmin(event: H3Event) {
  const { user } = await requireUserSession(event)
  if (user.role !== 'ADMIN') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Hanya admin yang dapat melakukan aksi ini'
    })
  }
  return user
}

// Ambil & validasi parameter [id] dari URL
export async function getIdParam(event: H3Event) {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })
  }
  return id
}
