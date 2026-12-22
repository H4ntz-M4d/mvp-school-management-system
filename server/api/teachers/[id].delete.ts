export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)

  const teacher = await prisma.teacher.findUnique({ where: { id } })
  if (!teacher) {
    throw createError({ statusCode: 404, statusMessage: 'Guru tidak ditemukan' })
  }

  // Akun login & jadwal mengajar ikut terhapus (Cascade),
  // kelas yang diwalikan menjadi tanpa wali (SetNull).
  await prisma.teacher.delete({ where: { id } })
  return { ok: true }
})
