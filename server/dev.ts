/*
 * Development and tests only; never part of the deployed function. Runs the CRM on an in-process Postgres, so nothing
 * has to be installed, and saves emails as files instead of sending them.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import nodemailer from 'nodemailer'
import { PARSERS, setDatabase, type Database } from './db.js'
import { setMailer } from './mail.js'

export interface SavedMail {
  to: string[]
  subject: string
  text: string
  attachments: { filename: string; content: Buffer }[]
}
export const outbox: SavedMail[] = []

/** `folder` keeps the data between runs; without it everything stays in memory. */
export async function useLocalServices(folder?: string) {
  if (folder) await mkdir(`${folder}/mail`, { recursive: true })
  const open = async (): Promise<Database> => {
    const lite = await PGlite.create({ dataDir: folder ? `${folder}/db` : undefined, parsers: PARSERS as never })
    return { query: (sql, params) => lite.query(sql, params) as never, tx: (work) => lite.transaction((t) => work({ query: (sql, params) => t.query(sql, params) as never })) }
  }
  // a real database is used in development too when one is set in .env
  if (!process.env.DATABASE_URL) setDatabase(open())
  if (process.env.SMTP_USER) return
  const file = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' })
  setMailer(async (mail) => {
    outbox.push({ to: mail.to as string[], subject: String(mail.subject), text: String(mail.text), attachments: (mail.attachments ?? []) as SavedMail['attachments'] })
    if (!folder) return
    const { message } = await file.sendMail(mail)
    const path = `${folder}/mail/${new Date().toISOString().replace(/[:.]/g, '-')}.eml`
    await writeFile(path, message as Buffer)
    console.log(`Email saved instead of sent: ${path}`)
  })
}
