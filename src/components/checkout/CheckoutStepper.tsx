import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type CheckoutStepId = "contact" | "address" | "method" | "payment";

export interface StepDef {
  id: CheckoutStepId;
  label: string;
}

interface Props {
  steps: StepDef[];
  current: CheckoutStepId;
  completed: CheckoutStepId[];
  onJump?: (step: CheckoutStepId) => void;
}

export const CheckoutStepper = ({ steps, current, completed, onJump }: Props) => {
  return (
    <ol className="flex w-full items-center gap-2 overflow-x-auto pb-1">
      {steps.map((step, idx) => {
        const isDone = completed.includes(step.id);
        const isCurrent = step.id === current;
        const clickable = !!onJump && (isDone || isCurrent);
        return (
          <li key={step.id} className="flex flex-1 items-center gap-2 min-w-0">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onJump?.(step.id)}
              className={cn(
                "flex min-w-0 items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                isCurrent && "bg-foreground text-background",
                !isCurrent && isDone && "bg-sage-soft text-sage-foreground hover:bg-sage-soft/80",
                !isCurrent && !isDone && "bg-card text-foreground/70 ring-1 ring-header-border",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold",
                  isCurrent && "bg-background/15 text-background",
                  !isCurrent && isDone && "bg-sage text-sage-foreground",
                  !isCurrent && !isDone && "bg-header-border text-foreground/60",
                )}
              >
                {isDone ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <span className="truncate">{step.label}</span>
            </button>
            {idx < steps.length - 1 && (
              <span className="h-px flex-1 bg-header-border" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default CheckoutStepper;