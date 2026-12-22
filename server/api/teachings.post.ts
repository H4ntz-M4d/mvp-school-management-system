import { z } from 'zod'

const bodySchema = z.object({
  classId: z.number().int().positive(),
  subjectId: z.number().int().positive(),
  teacherId: z.number().int().positive()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, bodySchema.parse)

  const [classroom, subject, teacher] = await Promise.all([
    prisma.classroom.findUnique({ where: { id: body.classId } }),
    prisma.subject.findUnique({ where: { id: body.subjectId } }),
    prisma.teacher.findUnique({ where: { id: body.teacherId } })
  ])
  if (!classroom || !subject || !teacher) {
    throw createError({ statusCode: 404, statusMessage: 'Kelas, mata pelajaran, atau guru tidak ditemukan' })
  }

  // Primary key (classId, subjectId): satu mapel di satu kelas hanya diajar satu guru
  const existing = await prisma.teachingAssignment.findUnique({
    where: { classId_subjectId: { classId: body.classId, subjectId: body.subjectId } },
    include: { teacher: true }
  })
  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: `${subject.name} di kelas ${classroom.name} sudah diajar oleh ${existing.teacher.name}`
    })
  }

  const teaching = await prisma.teachingAssignment.create({ data: body })
  setResponseStatus(event, 201)
  return teaching
})
