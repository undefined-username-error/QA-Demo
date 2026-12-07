export interface Notification {
  text: string
  color?: 'success' | 'error' | 'info' | 'warning'
  timeout?: number
}

/** A queue of toast messages, shown by <v-snackbar-queue> in the default layout. */
export const useNotify = () => {
  const queue = useState<Notification[]>('notify:queue', () => [])
  const push = (n: Notification) => queue.value.push({ timeout: 3000, ...n })
  return {
    queue,
    success: (text: string) => push({ text, color: 'success' }),
    error: (text: string) => push({ text, color: 'error', timeout: 5000 }),
    info: (text: string) => push({ text, color: 'info' }),
  }
}
