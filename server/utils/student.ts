import { z } from 'zod'

export const studentBodySchema = z.object({
  nis: z.string().trim().min(1, 'NIS wajib diisi'),
  name: z.string().trim().min(1, 'Nama wajib diisi'),
  status: z.enum(['AKTIF', 'LULUS', 'KELUAR']).default('AKTIF'),
  // Satu kolom classId = siswa hanya bisa berada di satu kelas
  classId: z.number().int().positive().nullable().optional()
})

export async function assertStudentInput(nis: string, classId?: number | null, excludeId?: number) {
  const existing = await prisma.student.findUnique({ where: { nis } })
  if (existing && existing.id !== excludeId) {
    throw createError({ statusCode: 409, statusMessage: `NIS ${nis} sudah digunakan oleh ${existing.name}` })
  }

  if (classId) {
    const classroom = await prisma.classroom.findUnique({ where: { id: classId } })
    if (!classroom) {
      throw createError({ statusCode: 404, statusMessage: `Kelas dengan ID ${classId} tidak ditemukan` })
    }
  }
}
