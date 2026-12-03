/**
 * The sizes of an `Avatar`: 24 px (`'sm'`), 32 px (`'default'`) or 40 px
 * (`'lg'`).
 *
 * @example
 * AVATAR_SIZES.map((size) => <Avatar key={size} size={size} />);
 */
export const AVATAR_SIZES = ['default', 'sm', 'lg'] as const;

/**
 * A size of an avatar, one of `AVATAR_SIZES`.
 *
 * @example
 * const size: AvatarSize = 'lg';
 */
export type AvatarSize = (typeof AVATAR_SIZES)[number];
