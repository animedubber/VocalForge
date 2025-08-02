import { cn } from "@/lib/utils";

interface RangeSliderProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  formatValue?: (value: number) => string;
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
  hideLabels?: boolean;
}

export default function RangeSlider({
  value,
  onChange,
  min,
  max,
  step,
  formatValue = (v) => v.toString(),
  leftLabel,
  rightLabel,
  className,
  hideLabels = false
}: RangeSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={cn("flex items-center space-x-4", className)}>
      {leftLabel && !hideLabels && (
        <span className="text-sm text-gray-500 w-12">{leftLabel}</span>
      )}
      <div className="flex-1 relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="audio-slider w-full"
          style={{ '--value': `${percentage}%` } as React.CSSProperties}
        />
        {!hideLabels && (
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{min}</span>
            <span>{Math.round((min + max) / 2)}</span>
            <span>{max}</span>
          </div>
        )}
      </div>
      {rightLabel && !hideLabels && (
        <span className="text-sm text-gray-500 w-12">{rightLabel}</span>
      )}
      <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded min-w-12 text-center">
        {formatValue(value)}
      </span>
    </div>
  );
}
