import { z } from 'zod'
import type { Prisma } from '~~/prisma/generated/client'

const querySchema = z.object({
  q: z.string().trim().optional(),
  // 0 = siswa yang belum punya kelas
  classId: z.coerce.number().int().min(0).optional()
})

// GET /api/students?q=ahmad&classId=2
export default defineEventHandler(async (event) => {
  const { q, classId } = await getValidatedQuery(event, querySchema.parse)

  const where: Prisma.StudentWhereInput = {}
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { nis: { contains: q } }
    ]
  }
  if (classId !== undefined) {
    where.classId = classId === 0 ? null : classId
  }

  return await prisma.student.findMany({
    where,
    orderBy: [{ name: 'asc' }],
    include: { class: { select: { id: true, name: true } } }
  })
})
