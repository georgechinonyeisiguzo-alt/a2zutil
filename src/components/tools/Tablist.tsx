import { useRef } from "react";
import type { KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type TablistOption<T extends string> = {
  key: T;
  label: string;
  icon?: LucideIcon;
  title?: string;
};

/**
 * Accessible single-select group with roving tabindex and arrow-key
 * navigation. Use role="tablist" when selecting swaps the visible
 * input/output panel (e.g. Base64 vs URL encode); role="radiogroup" when
 * it only changes a setting in place (e.g. sort order). Both patterns share
 * the same keyboard model, hence one component.
 */
export function Tablist<T extends string>({
  label,
  options,
  value,
  onChange,
  role = "tablist",
  size = "default",
  panelId,
  className,
}: {
  label: string;
  options: TablistOption<T>[];
  value: T;
  onChange: (key: T) => void;
  role?: "tablist" | "radiogroup";
  size?: "default" | "sm";
  panelId?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRole = role === "tablist" ? "tab" : "radio";

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const idx = options.findIndex((o) => o.key === value);
    if (idx === -1) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      nextIdx = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = options.length - 1;
    if (nextIdx === null) return;
    const next = options[nextIdx];
    if (!next) return;
    e.preventDefault();
    onChange(next.key);
    containerRef.current?.querySelector<HTMLButtonElement>(`[data-key="${next.key}"]`)?.focus();
  }

  return (
    <>
      {/* Below ~480px a wrapping pill row reads as a broken blob — collapse to a select instead. */}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={cn(
          "flex h-9 w-full min-[480px]:hidden rounded-md border border-input bg-surface px-3 text-sm text-foreground",
          className,
        )}
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
      <div
        ref={containerRef}
        role={role}
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          "hidden flex-wrap gap-2 min-[480px]:flex",
          size === "sm" && "gap-1",
          className,
        )}
      >
        {options.map((o) => {
          const selected = o.key === value;
          const Icon = o.icon;
          return (
            <Button
              key={o.key}
              id={panelId ? `${panelId}-tab-${o.key}` : undefined}
              data-key={o.key}
              type="button"
              role={itemRole}
              size={size}
              aria-selected={role === "tablist" ? selected : undefined}
              aria-checked={role === "radiogroup" ? selected : undefined}
              aria-controls={role === "tablist" ? panelId : undefined}
              tabIndex={selected ? 0 : -1}
              variant={selected ? "default" : "secondary"}
              title={o.title}
              onClick={() => onChange(o.key)}
            >
              {Icon ? <Icon /> : null}
              {o.label}
            </Button>
          );
        })}
      </div>
    </>
  );
}
