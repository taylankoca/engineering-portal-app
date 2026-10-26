"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { localeTag } from "@/i18n/translations";
import { cn } from "@/lib/utils";
import { CountryFlag } from "@/components/ui/country-flag";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PHONE_COUNTRIES,
  composePhone,
  formatTurkeyNational,
  onlyDigits,
  parsePhone,
} from "@/lib/phone";

export type PhoneInputProps = {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
};

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ value = "", onChange, onBlur, id, name, disabled, className, placeholder }, ref) => {
    const { t, locale } = useI18n();
    const countryNames = React.useMemo(() => {
      try {
        return new Intl.DisplayNames([localeTag(locale)], { type: "region" });
      } catch {
        return null;
      }
    }, [locale]);
    const countryLabel = React.useCallback(
      (code: string, fallback: string) => {
        if (code === "OTHER") return t("common", "otherCountry");
        return countryNames?.of(code) || fallback;
      },
      [countryNames, t]
    );
    const initial = parsePhone(value);
    const [countryCode, setCountryCode] = React.useState(initial.countryCode);
    const [national, setNational] = React.useState(initial.national);
    const stateRef = React.useRef({ countryCode, national });
    stateRef.current = { countryCode, national };

    React.useEffect(() => {
      const current = stateRef.current;
      if (composePhone(current.countryCode, current.national) === (value || "")) {
        return;
      }
      const next = parsePhone(value);
      setCountryCode(next.countryCode);
      setNational(next.national);
    }, [value]);

    const emit = (code: string, nat: string) => {
      onChange?.(composePhone(code, nat));
    };

    const selected = PHONE_COUNTRIES.find((item) => item.code === countryCode) || PHONE_COUNTRIES[0];
    const isTurkey = countryCode === "TR";
    const hint = placeholder || (isTurkey ? "5XX XXX XX XX" : "");

    const selectCountry = (code: string) => {
      if (code === "OTHER") {
        setCountryCode(code);
        setNational("");
        emit(code, "");
        return;
      }
      const nat = code === "TR" ? formatTurkeyNational(national) : national;
      setCountryCode(code);
      setNational(nat);
      emit(code, nat);
    };

    return (
      <div
        className={cn(
          "flex h-10 w-full items-stretch overflow-hidden rounded-md border border-input bg-background ring-offset-background focus-within:ring-2 focus-within:ring-ring",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={disabled}>
            <button
              type="button"
              aria-label="Country code"
              className="flex h-full shrink-0 items-center gap-1.5 border-r border-input bg-transparent px-2.5 text-sm focus:outline-none disabled:cursor-not-allowed"
            >
              <CountryFlag
                code={selected.code}
                title={countryLabel(selected.code, selected.name)}
              />
              <span className="tabular-nums">
                {selected.code === "OTHER"
                  ? countryLabel(selected.code, selected.name)
                  : `+${selected.dial}`}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-72 w-64 overflow-y-auto">
            {PHONE_COUNTRIES.map((country) => {
              const label = countryLabel(country.code, country.name);
              return (
              <DropdownMenuItem
                key={country.code}
                onClick={() => selectCountry(country.code)}
                className="gap-2"
              >
                <CountryFlag code={country.code} title={label} />
                <span className="min-w-0 flex-1 truncate">{label}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {country.code === "OTHER" ? "" : `+${country.dial}`}
                </span>
              </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
        <input
          ref={ref}
          id={id}
          name={name}
          type="tel"
          inputMode={isTurkey ? "numeric" : "tel"}
          disabled={disabled}
          value={national}
          placeholder={hint}
          onBlur={onBlur}
          onChange={(event) => {
            const raw = event.target.value;
            if (isTurkey) {
              const formatted = formatTurkeyNational(onlyDigits(raw));
              setNational(formatted);
              emit(countryCode, formatted);
              return;
            }
            setNational(raw);
            emit(countryCode, raw);
          }}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
        />
      </div>
    );
  }
);
PhoneInput.displayName = "PhoneInput";
