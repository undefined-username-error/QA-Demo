export default defineEventHandler(() => ({
  status: 'ok',
  uptimeSeconds: Math.round(process.uptime()),
  timestamp: new Date().toISOString(),
}))
