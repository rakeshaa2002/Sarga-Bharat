// Vercel runs this one function for every /api address (see "rewrites" in vercel.json).
export { handle as default } from '../server/app.js'
