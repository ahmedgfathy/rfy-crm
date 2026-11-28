import { Field, inputClass } from "@/components/shipments/panel-kit";
import { t, type Locale } from "@/lib/i18n";

/** ISO yyyy-mm-dd value for a date input, or "" when unset. */
export function dateValue(value: Date | string | null | undefined) {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function LabeledSelect({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <Field label={label}>
      <select name={name} className={inputClass} defaultValue={defaultValue ?? ""}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function supplierOptions(locale: Locale, suppliers: Array<{ id: string; name: string }>) {
  return [
    { value: "", label: t(locale, "fleet.notSet") },
    ...suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name })),
  ];
}
