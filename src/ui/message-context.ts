import { type Context, createContext } from 'react';

import type { MessageAlign } from './message-aligns';

// The side that a Message stands on, for the parts inside it and for a Bubble,
// from shadcn's message (base-mira), fetched 2026-12-05. It is in a file of its
// own, since a component file exports only components, and a Bubble reads it
// too. Outside a Message it is 'start'.
export const MessageAlignContext: Context<MessageAlign> = createContext<MessageAlign>('start');
