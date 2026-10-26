"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** Bugünün YYYY-MM-DD değeri; takvim içinde bulunulan yılda açılsın diye. */
export function todayDateValue(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

type DateInputProps = Omit<React.ComponentProps<"input">, "type">;

/**
 * Operasyonel tarihler için. Boş alana tıklanınca içinde bulunulan yıl
 * (bugünün tarihi) hazır gelir. Doğum günü / işe giriş için kullanılmaz.
 */
const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  ({ onFocus, onChange, value, defaultValue, ...props }, ref) => {
    const innerRef = React.useRef<HTMLInputElement | null>(null);

    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const seedCurrentYear = (element: HTMLInputElement) => {
      if (element.value) return;
      const next = todayDateValue();
      const prototype = window.HTMLInputElement.prototype;
      const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");
      descriptor?.set?.call(element, next);
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
      if (onChange) {
        onChange({
          target: element,
          currentTarget: element,
        } as React.ChangeEvent<HTMLInputElement>);
      }
    };

    return (
      <Input
        {...props}
        ref={setRefs}
        type="date"
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        onFocus={(event) => {
          seedCurrentYear(event.currentTarget);
          onFocus?.(event);
        }}
      />
    );
  }
);
DateInput.displayName = "DateInput";

export { DateInput };
