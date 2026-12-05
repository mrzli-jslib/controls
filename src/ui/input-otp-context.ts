import { type Context, createContext } from 'react';

// Whether a part stands inside an InputOTP, which provides `true`, so that an
// InputOTPSlot outside one throws a clear error. It is the library's own,
// since input-otp doesn't document the default of its OTPInputContext, and in
// a file of its own, since a component file exports only components.
export const InputOTPInsideContext: Context<boolean> = createContext(false);
