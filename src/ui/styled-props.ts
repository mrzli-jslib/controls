// The props of a Base UI part that a control styles, with `className` only a
// string. Base UI also takes a function of the part's state there, which cn()
// would drop, because the control merges the caller's classes with its own.
export type StyledProps<TProps> = Omit<TProps, 'className'> & {
  readonly className?: string;
};
