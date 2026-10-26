"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DateInput, todayDateValue } from "@/components/ui/date-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/context";
import { localizedFormFieldLabel, localizedFormOption, localizedFormTitle } from "@/lib/form-labels";
import type { FormDetail, FormField, User } from "@/types";

const AUTO_FIELD_KEYS = ["tarih", "saat", "personel_adi_soyadi", "personel_gorevi"] as const;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function autoFieldValues(user: User | null): Record<string, string> {
  const now = new Date();
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim();
  return {
    tarih: todayDateValue(now),
    saat: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    personel_adi_soyadi: name,
    personel_gorevi: (user?.title || "").trim(),
  };
}

function applyAutoFields(fields: FormField[], values: Record<string, string>): FormField[] {
  return fields.map((field) => {
    if (!Object.prototype.hasOwnProperty.call(values, field.key)) return field;
    const type = field.key === "tarih" ? "date" : field.key === "saat" ? "time" : "text";
    return { ...field, type, default: values[field.key], read_only: true };
  });
}

function buildSchema(fields: FormField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    if (field.read_only) continue;
    let validator: z.ZodTypeAny = z.string();
    if (field.type === "number") validator = z.coerce.number();
    if (!field.required) validator = validator.optional();
    else if (field.type !== "number") validator = (validator as z.ZodString).min(1, "Zorunlu alan");
    shape[field.key] = validator;
  }
  return z.object(shape);
}

function FieldInput({
  field,
  label,
  register,
  setValue,
  watch,
}: {
  field: FormField;
  label: string;
  register: ReturnType<typeof useForm>["register"];
  setValue: ReturnType<typeof useForm>["setValue"];
  watch: ReturnType<typeof useForm>["watch"];
}) {
  const common = { id: field.key, disabled: field.read_only, ...register(field.key) };
  const options = field.options || [];
  const { t } = useI18n();
  const optionText = (opt: string, index: number) => {
    const fromApi = field.option_labels?.[index];
    if (fromApi && fromApi !== opt) return fromApi;
    return localizedFormOption(opt, t);
  };

  if (field.type === "textarea") {
    return <Textarea placeholder={label} defaultValue={field.default || ""} {...common} />;
  }

  if ((field.type === "select" || field.type === "radio" || field.type === "checkbox-group") && options.length) {
    if (field.type === "select") {
      return (
        <select className="flex h-10 w-full rounded-md border px-3 text-sm" {...common}>
          <option value="">{t("forms", "selectPlaceholder")}</option>
          {options.map((opt, index) => (
            <option key={opt} value={opt}>{optionText(opt, index)}</option>
          ))}
        </select>
      );
    }

    if (field.type === "radio") {
      return (
        <div className="space-y-2">
          {options.map((opt, index) => (
            <label key={opt} className="flex items-center gap-2 text-sm">
              <input type="radio" value={opt} disabled={field.read_only} {...register(field.key)} />
              {optionText(opt, index)}
            </label>
          ))}
        </div>
      );
    }

    const raw = watch(field.key);
    const selected = String(raw || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return (
      <div className="space-y-2">
        {options.map((opt, index) => (
          <label key={opt} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(opt)}
              disabled={field.read_only}
              onChange={() => {
                const next = selected.includes(opt)
                  ? selected.filter((item) => item !== opt)
                  : [...selected, opt];
                setValue(field.key, next.join(", "));
              }}
            />
            {optionText(opt, index)}
          </label>
        ))}
      </div>
    );
  }

  if (field.type === "checkbox") {
    return (
      <input
        type="checkbox"
        className="h-4 w-4"
        disabled={field.read_only}
        defaultChecked={Boolean(field.default)}
        value="1"
        {...register(field.key)}
      />
    );
  }

  if (field.type === "date") {
    return <DateInput defaultValue={field.default || ""} {...common} />;
  }

  const inputType =
    field.type === "number" ? "number" : field.type === "time" ? "time" : field.type === "email" ? "email" : "text";

  return (
    <Input
      type={inputType}
      defaultValue={field.default || ""}
      {...common}
    />
  );
}

export function FormFillClient({ form, user }: { form: FormDetail; user: User | null }) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const labelFor = (field: FormField) => localizedFormFieldLabel(field.key, field.label, t);
  const [autoValues] = useState(() => autoFieldValues(user));
  const staticFields = useMemo(
    () => applyAutoFields(form.static_fields, autoValues),
    [form.static_fields, autoValues],
  );
  const allFields = [...staticFields, ...form.dynamic_fields];
  const schema = buildSchema(allFields);
  type FormValues = z.infer<typeof schema>;

  const { register, handleSubmit, setValue, watch, formState: { isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });
  const konumValue = watch("konum");
  const meetingIsZoom = form.code === "toplanti-formu" && String(konumValue || "").trim().toLowerCase() === "zoom";
  const visibleFields = allFields.filter((field) => {
    if (form.code !== "toplanti-formu") return true;
    if (field.key === "zoom_linki") return meetingIsZoom;
    if (field.key === "konum_ayrintisi") return !meetingIsZoom;
    return true;
  });

  const onSubmit = async (values: FormValues) => {
    const submitted = { ...values } as Record<string, unknown>;
    if (form.code === "toplanti-formu") {
      const konum = String(submitted.konum || "").trim().toLowerCase();
      if (konum === "zoom") {
        if (!String(submitted.zoom_linki || "").trim()) {
          toast.error(t("forms", "zoomRequired"));
          return;
        }
        delete submitted.konum_ayrintisi;
      } else {
        delete submitted.zoom_linki;
      }
    }
    const staticKeys = new Set(form.static_fields.map((field) => field.key));
    const payload: Record<string, unknown> = { fields: {} };
    const dynamic: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(submitted)) {
      if (staticKeys.has(key)) payload[key] = value;
      else dynamic[key] = value;
    }
    for (const key of AUTO_FIELD_KEYS) {
      if (staticKeys.has(key)) payload[key] = autoValues[key];
    }
    payload.fields = dynamic;

    try {
      const res = await fetch(`/api/forms/${form.code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Locale": locale },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || t("forms", "submitFailed"));
      toast.success(result.message || t("forms", "submitted"));
      router.push("/submissions");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("forms", "submitFailed"));
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/forms"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        {t("forms", "title")}
      </Link>
      <Card>
      <CardHeader>
        <CardTitle>{localizedFormTitle(form.code, form.title, t)}</CardTitle>
        <CardDescription>{form.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {form.requires_approval && (
          <p className="mb-4 text-sm text-muted-foreground">
            {t("forms", "approvalNotice")}
          </p>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {visibleFields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key}>
                {labelFor(field)}
                {field.required && !field.read_only && <span className="text-destructive"> *</span>}
              </Label>
              <FieldInput field={field} label={labelFor(field)} register={register} setValue={setValue} watch={watch} />
            </div>
          ))}
          {form.can_submit ? (
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {t("forms", "submit")}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t("forms", "cannotSubmit")}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
    </div>
  );
}
