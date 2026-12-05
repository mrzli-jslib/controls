/**
 * The ends of a message scroller that a `MessageScrollerButton` scrolls to:
 * the first message (`'start'`) or the latest one (`'end'`).
 *
 * @example
 * MESSAGE_SCROLLER_BUTTON_DIRECTIONS.map((direction) => <MessageScrollerButton key={direction} direction={direction} />);
 */
export const MESSAGE_SCROLLER_BUTTON_DIRECTIONS = ['start', 'end'] as const;

/**
 * An end of a message scroller, one of `MESSAGE_SCROLLER_BUTTON_DIRECTIONS`.
 *
 * @example
 * const direction: MessageScrollerButtonDirection = 'start';
 */
export type MessageScrollerButtonDirection = (typeof MESSAGE_SCROLLER_BUTTON_DIRECTIONS)[number];
