"use client";

import { OTPInput, OTPInputContext } from "input-otp";
import { useContext } from "react";

function Slot({index}:{index:number}) {
  const {slots}=useContext(OTPInputContext);
  const slot=slots[index];
  return <span className="otp-slot" data-active={slot.isActive} aria-hidden="true">{slot.char || (slot.hasFakeCaret ? <i/> : null)}</span>;
}

export function InputOTP({value,onChange}:{value:string;onChange:(value:string)=>void}) {
  return <OTPInput name="otp" value={value} onChange={onChange} maxLength={8} autoFocus autoComplete="one-time-code" aria-label="Verification code" render={()=><div className="otp-slots">{Array.from({length:8},(_,index)=><Slot key={index} index={index}/>)}</div>}/>;
}
