export default defineEventHandler(async () => {
  return await prisma.student.findMany({
    orderBy: [{ name: 'asc' }],
    include: { class: { select: { id: true, name: true } } }
  })
})
