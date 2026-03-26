const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo1234', 10)
  const user = await prisma.user.upsert({
    where: { email: 'demo@taskflow.dev' },
    update: {},
    create: { name: 'Demo User', email: 'demo@taskflow.dev', password: hashedPassword },
  })
  console.log('✅ Demo user created:', user.email)

  // Clear existing tasks for demo user
  await prisma.task.deleteMany({ where: { userId: user.id } })

  // Seed tasks
  const tasks = [
    { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment', status: 'todo', priority: 'high' },
    { title: 'Write API documentation', description: 'Document all REST endpoints with examples', status: 'todo', priority: 'medium' },
    { title: 'Design onboarding flow', description: 'Create wireframes for new user onboarding', status: 'todo', priority: 'low' },
    { title: 'Implement dark mode', status: 'todo', priority: 'low' },
    { title: 'Build Kanban board UI', description: 'Drag-and-drop task management board', status: 'inprogress', priority: 'high' },
    { title: 'Integrate k6 browser tests', description: 'Write performance tests using k6 browser module', status: 'inprogress', priority: 'high' },
    { title: 'Database schema design', description: 'Prisma schema with User, Task, Project models', status: 'done', priority: 'high' },
    { title: 'JWT authentication', description: 'Custom login with bcrypt and JWT tokens', status: 'done', priority: 'high' },
    { title: 'Landing page', description: 'Marketing page with features overview', status: 'done', priority: 'medium' },
    { title: 'Login & register forms', status: 'done', priority: 'medium' },
    { title: 'Initial project setup', description: 'Next.js + Tailwind + Prisma boilerplate', status: 'archived', priority: 'low' },
    { title: 'Repository initialised', status: 'archived', priority: 'low' },
  ]

  for (const task of tasks) {
    await prisma.task.create({ data: { ...task, userId: user.id } })
  }
  console.log(`✅ Created ${tasks.length} demo tasks`)
  console.log('\n🎉 Seed complete! Login with: demo@taskflow.dev / demo1234')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
