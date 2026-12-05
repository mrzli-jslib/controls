/**
 * The statuses of a `TraceLine`: still going (`'running'`, with a pulsing
 * title), failed (`'error'`, in the destructive color), or not started yet
 * (`'pending'`, dimmed).
 *
 * @example
 * TRACE_STATUSES.map((status) => <TraceLine key={status} status={status} />);
 */
export const TRACE_STATUSES = ['running', 'error', 'pending'] as const;

/**
 * A status of a trace line, one of `TRACE_STATUSES`.
 *
 * @example
 * const status: TraceStatus = 'running';
 */
export type TraceStatus = (typeof TRACE_STATUSES)[number];
