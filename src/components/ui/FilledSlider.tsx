import React from 'react';

interface FilledSliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  fillColor?: string;
  trackColor?: string;
  thumbColor?: string;
  heightPx?: number;
  onValueChange: (val: number) => void;
}

export const FilledSlider: React.FC<FilledSliderProps> = ({
  value,
  min = 0,
  max = 100,
  step = 1,
  fillColor = '#F5DFB0',
  trackColor = 'rgba(255,255,255,0.14)',
  thumbColor,
  heightPx = 6,
  onValueChange,
  className = '',
  style,
  ...rest
}) => {
  const safeRange = Math.max(0.0001, max - min);
  const pct = Math.max(0, Math.min(100, ((value - min) / safeRange) * 100));

  return (
    <input
      {...rest}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onValueChange(Number(e.target.value))}
      className={`pixel-slider ${className}`}
      style={{
        height: `${heightPx}px`,
        '--slider-h': `${heightPx}px`,
        '--slider-fill': fillColor,
        '--slider-track': trackColor,
        '--slider-thumb': thumbColor ?? fillColor,
        '--slider-pct': `${pct}%`,
        ...style,
      } as React.CSSProperties}
    />
  );
};
