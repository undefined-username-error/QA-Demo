export const cards = {
  valid: '4242 4242 4242 4242',
  /** Passes validation, but the payment is refused. */
  declined: '4000 0000 0000 0002',
  /** Wrong checksum. */
  invalid: '4242 4242 4242 4241',
} as const;
