import { send, setResponseStatus, type H3Event } from 'h3';

/** Answers with an error in the same JSON shape as the real API. */
export const sendApiError = (
  event: H3Event,
  statusCode: number,
  message: string,
  errors: { field: string; message: string }[] = [],
) => {
  setResponseStatus(event, statusCode);
  return send(event, JSON.stringify({ error: true, statusCode, message, data: { errors } }), 'application/json');
};
