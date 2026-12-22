export default defineEventHandler(async () => {
  return await prisma.teacher.findMany({
    orderBy: { name: 'asc' },
    include: {
      homeroomOf: { select: { id: true, name: true } },
      user: { select: { username: true } },
      teachings: {
        include: {
          class: { select: { id: true, name: true } },
          subject: { select: { id: true, name: true } }
        }
      }
    }
  })
})
