"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Progress from "@radix-ui/react-progress";
import type { ReactNode } from "react";

// shadcn/ui's Radix composition, styled with the existing Billboard tokens.
export function DialogContent({children}: {children: ReactNode}) {
  return <Dialog.Portal><Dialog.Overlay className="account-overlay"/>
    <Dialog.Content className="account-dialog">{children}
      <Dialog.Close className="account-close" aria-label="Close account dialog">×</Dialog.Close>
    </Dialog.Content></Dialog.Portal>;
}
export { Dialog };

export function StepProgress({step,total}: {step:number;total:number}) {
  return <Progress.Root className="setup-progress" value={step} max={total} aria-label="Profile setup progress">
    <Progress.Indicator style={{transform:"translateX(-"+(100-100*step/total)+"%)"}}/>
  </Progress.Root>;
}
