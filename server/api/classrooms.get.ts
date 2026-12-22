export default defineEventHandler(async () => {
  return await prisma.classroom.findMany({
    orderBy: {
      createdAt: 'desc'
    }
  })
})
