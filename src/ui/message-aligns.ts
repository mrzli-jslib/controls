/**
 * The sides of a conversation that a `Message` stands on: the start
 * (`'start'`), such as the left in a left-to-right page, and the end
 * (`'end'`).
 *
 * @example
 * MESSAGE_ALIGNS.map((align) => <Message key={align} align={align} />);
 */
export const MESSAGE_ALIGNS = ['start', 'end'] as const;

/**
 * A side of a conversation, one of `MESSAGE_ALIGNS`.
 *
 * @example
 * const align: MessageAlign = 'end';
 */
export type MessageAlign = (typeof MESSAGE_ALIGNS)[number];
