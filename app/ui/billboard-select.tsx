"use client";

import * as Select from "@radix-ui/react-select";
import { Children, isValidElement, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (value:string) => void;
  name?: string;
  "aria-label"?: string;
};

// Keep option text independent from the submitted value, including the empty "All" option.
function optionText(children: ReactNode): string {
  return Children.toArray(children).join("");
}

export function BillboardSelect({children,value,defaultValue,onValueChange,name,"aria-label":label}:Props) {
  const options = Children.toArray(children).filter(child => isValidElement<{value?:string|number;children:ReactNode}>(child))
    .map(option => {
      const text=optionText(option.props.children);
      return {text,value:String(option.props.value ?? text)};
    });
  const [selected,setSelected]=useState(String(defaultValue ?? options[0]?.value ?? ""));
  const current=String(value ?? selected);
  const chosen=options.find(option=>option.value===current) ?? options[0];
  return <>
    {name && <input type="hidden" name={name} value={chosen?.value ?? ""}/>}
    <Select.Root disabled={!chosen} value={chosen ? "v:"+chosen.value : undefined} onValueChange={encoded=>{
      const next=encoded.slice(2);
      setSelected(next);
      onValueChange?.(next);
    }}>
      <Select.Trigger className="billboard-select" aria-label={label}>
        <Select.Value>{chosen?.text}</Select.Value><Select.Icon aria-hidden="true">⌄</Select.Icon>
      </Select.Trigger>
      <Select.Portal><Select.Content position="popper" sideOffset={4} collisionPadding={8} className="billboard-select-menu">
        <Select.ScrollUpButton className="select-scroll">▴</Select.ScrollUpButton>
        <Select.Viewport>{options.map(option=><Select.Item className="billboard-option" key={option.value} value={"v:"+option.value} textValue={option.text}>
          <Select.ItemText>{option.text}</Select.ItemText><Select.ItemIndicator aria-hidden="true">✓</Select.ItemIndicator>
        </Select.Item>)}</Select.Viewport>
        <Select.ScrollDownButton className="select-scroll">▾</Select.ScrollDownButton>
      </Select.Content></Select.Portal>
    </Select.Root>
  </>;
}
