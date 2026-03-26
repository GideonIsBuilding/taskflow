import path from 'node:path'
import { defineConfig } from 'prisma/config'

// This file is only needed if you are using Prisma 7+.
// Prisma 7 moved datasource URL config here from schema.prisma.
export default defineConfig({
  earlyAccess: true,
  schema: path.join('prisma', 'schema.prisma'),
})
