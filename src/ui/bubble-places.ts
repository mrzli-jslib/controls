/**
 * The sides of a conversation that a `Bubble` stands on: the start
 * (`'start'`), such as the left in a left-to-right page, and the end
 * (`'end'`).
 *
 * @example
 * BUBBLE_ALIGNS.map((align) => <Bubble key={align} align={align} />);
 */
export const BUBBLE_ALIGNS = ['start', 'end'] as const;

/**
 * A side of a conversation, one of `BUBBLE_ALIGNS`.
 *
 * @example
 * const align: BubbleAlign = 'end';
 */
export type BubbleAlign = (typeof BUBBLE_ALIGNS)[number];

/**
 * The edges of a `Bubble` that its `BubbleReactions` stand on: the top
 * (`'top'`) or the bottom (`'bottom'`), half over the edge.
 *
 * @example
 * BUBBLE_REACTIONS_SIDES.map((side) => <BubbleReactions key={side} side={side} />);
 */
export const BUBBLE_REACTIONS_SIDES = ['top', 'bottom'] as const;

/**
 * An edge of a bubble for its reactions, one of `BUBBLE_REACTIONS_SIDES`.
 *
 * @example
 * const side: BubbleReactionsSide = 'top';
 */
export type BubbleReactionsSide = (typeof BUBBLE_REACTIONS_SIDES)[number];

/**
 * The corners of a `Bubble` that its `BubbleReactions` stand at: the start
 * (`'start'`) or the end (`'end'`) one.
 *
 * @example
 * BUBBLE_REACTIONS_ALIGNS.map((align) => <BubbleReactions key={align} align={align} />);
 */
export const BUBBLE_REACTIONS_ALIGNS = ['start', 'end'] as const;

/**
 * A corner of a bubble for its reactions, one of `BUBBLE_REACTIONS_ALIGNS`.
 *
 * @example
 * const align: BubbleReactionsAlign = 'start';
 */
export type BubbleReactionsAlign = (typeof BUBBLE_REACTIONS_ALIGNS)[number];
