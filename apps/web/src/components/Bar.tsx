/** Горизонтальная шкала 0–1 с анимацией заполнения. */
export function Bar({
  value,
  color,
  height = 'h-2.5',
}: {
  value: number;
  color: string;
  height?: string;
}) {
  return (
    <div className={`${height} overflow-hidden rounded-full bg-line`}>
      <div
        className={`${height} ${color} origin-left animate-grow rounded-full transition-[width] duration-500`}
        style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }}
      />
    </div>
  );
}
