export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)

  const classroom = await prisma.classroom.findUnique({ where: { id } })
  if (!classroom) {
    throw createError({ statusCode: 404, statusMessage: 'Kelas tidak ditemukan' })
  }

  // Aturan bisnis: kelas tidak boleh dihapus jika masih memiliki siswa AKTIF.
  // Siswa LULUS/KELUAR tidak menghalangi; classId mereka menjadi null (onDelete: SetNull).
  const activeStudents = await prisma.student.count({
    where: { classId: id, status: 'AKTIF' }
  })
  if (activeStudents > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: `Kelas ${classroom.name} masih memiliki ${activeStudents} siswa aktif`
    })
  }

  await prisma.classroom.delete({ where: { id } })
  return { ok: true }
})
