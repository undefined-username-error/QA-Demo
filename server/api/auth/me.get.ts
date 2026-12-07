export default defineEventHandler((event) => toPublicUser(requireUser(event)))
