/**
 * The states of an `Attachment`: waiting for its upload (`'idle'`, with a
 * dashed border), being uploaded, being processed, failed (`'error'`, in the
 * destructive color), or finished (`'done'`).
 *
 * @example
 * ATTACHMENT_STATES.map((state) => <Attachment key={state} state={state} />);
 */
export const ATTACHMENT_STATES = ['idle', 'uploading', 'processing', 'error', 'done'] as const;

/**
 * A state of an attachment, one of `ATTACHMENT_STATES`.
 *
 * @example
 * const state: AttachmentState = 'uploading';
 */
export type AttachmentState = (typeof ATTACHMENT_STATES)[number];

/**
 * The sizes of an `Attachment`: `'default'`, small (`'sm'`) and extra small
 * (`'xs'`), with a media of 32, 28 and 24 px.
 *
 * @example
 * ATTACHMENT_SIZES.map((size) => <Attachment key={size} size={size} />);
 */
export const ATTACHMENT_SIZES = ['default', 'sm', 'xs'] as const;

/**
 * A size of an attachment, one of `ATTACHMENT_SIZES`.
 *
 * @example
 * const size: AttachmentSize = 'sm';
 */
export type AttachmentSize = (typeof ATTACHMENT_SIZES)[number];

/**
 * The orientations of an `Attachment`: its media beside its text
 * (`'horizontal'`), or above it, in a narrow card (`'vertical'`).
 *
 * @example
 * ATTACHMENT_ORIENTATIONS.map((orientation) => <Attachment key={orientation} orientation={orientation} />);
 */
export const ATTACHMENT_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/**
 * An orientation of an attachment, one of `ATTACHMENT_ORIENTATIONS`.
 *
 * @example
 * const orientation: AttachmentOrientation = 'vertical';
 */
export type AttachmentOrientation = (typeof ATTACHMENT_ORIENTATIONS)[number];

/**
 * The looks of an `AttachmentMedia`: an icon in a muted square (`'icon'`), or
 * an image that fills it (`'image'`), which is dimmed while the attachment is
 * being uploaded, processed or has failed.
 *
 * @example
 * ATTACHMENT_MEDIA_VARIANTS.map((variant) => <AttachmentMedia key={variant} variant={variant} />);
 */
export const ATTACHMENT_MEDIA_VARIANTS = ['icon', 'image'] as const;

/**
 * A look of an attachment's media, one of `ATTACHMENT_MEDIA_VARIANTS`.
 *
 * @example
 * const variant: AttachmentMediaVariant = 'image';
 */
export type AttachmentMediaVariant = (typeof ATTACHMENT_MEDIA_VARIANTS)[number];
