import { connectDB } from './config/db.js'
import { env } from './config/env.js'
import { createApp } from './app.js'
import { seedDatabase } from './seed/seedData.js'

async function startServer() {
  await connectDB()
  const seedResult = await seedDatabase({ forceReset: false })
  if (seedResult.seeded) {
    console.log(seedResult.message)
  }

  const app = createApp()
  app.listen(env.port, () => {
    console.log(`Memory Care API listening on http://localhost:${env.port}`)
  })
}

startServer().catch((err) => {
  console.error('Failed to start Memory Care backend:', err)
  process.exit(1)
})
