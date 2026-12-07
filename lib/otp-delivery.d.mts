export function sendVerificationOTP(input: {email: string; otp: string; name?:string}): Promise<void>;
export function sendWelcomeEmail(input: {email:string;name:string;origin:string}): Promise<void>;
