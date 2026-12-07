import { useState } from "react";
import { Star } from "lucide-react";

export function StarDisplay({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  const iconClass = size === "md" ? "h-5 w-5" : "h-3.5 w-3.5";

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= filled ? "text-primary fill-primary" : "text-muted-foreground/35"
          }`}
        />
      ))}
    </span>
  );
}

export function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? value;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(0)}
        aria-pressed={value === 0}
        className={`h-9 px-2.5 rounded-lg border text-xs font-medium transition ${
          value === 0
            ? "border-primary bg-primary/15 text-primary"
            : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
        }`}
      >
        0 estrelas
      </button>
      <div
        className="inline-flex items-center gap-1"
        onMouseLeave={() => setHovered(null)}
        role="group"
        aria-label="Escolher nota de 0 a 5 estrelas"
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
            aria-pressed={value === star}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange(star)}
            className="p-1 rounded-md hover:bg-muted transition"
          >
            <Star
              className={`h-6 w-6 transition-transform ${
                star <= active
                  ? "text-primary fill-primary scale-105"
                  : "text-muted-foreground/40"
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-muted-foreground">
        {active} de 5 {active === 1 ? "estrela" : "estrelas"}
      </span>
    </div>
  );
}