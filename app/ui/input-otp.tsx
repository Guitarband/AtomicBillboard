"use client";

import { OTPInput } from "input-otp";

export function InputOTP({value,onChange}:{value:string;onChange:(value:string)=>void}) {
  return <OTPInput name="otp" value={value} onChange={onChange} maxLength={8} autoFocus autoComplete="one-time-code" aria-label="Verification code" render={({slots})=><div className="otp-slots">{slots.map((slot,index)=><span className="otp-slot" data-active={slot.isActive} aria-hidden="true" key={index}>{slot.char || (slot.hasFakeCaret ? <i/> : null)}</span>)}</div>}/>;
}
