export default defineEventHandler(async () => {
  return await prisma.teachingAssignment.findMany({
    orderBy: [{ class: { name: 'asc' } }, { subject: { name: 'asc' } }],
    include: {
      class: { select: { id: true, name: true } },
      subject: { select: { id: true, code: true, name: true } },
      teacher: { select: { id: true, nip: true, name: true } }
    }
  })
})
