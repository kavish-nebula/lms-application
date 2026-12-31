import { ConsoleLogger } from '@nestjs/common'

/** One JSON object on each line in production, which Cloud Logging reads; plain text on a developer's computer. */
export const createLogger = (name: string) => new ConsoleLogger(name, { json: process.env.NODE_ENV === 'production', colors: process.stdout.isTTY })
