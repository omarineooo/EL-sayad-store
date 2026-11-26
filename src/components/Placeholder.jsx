// Styled box that stands in for any image. Replace with <img> later.
export default function Placeholder({ label, ratio = '1 / 1', className = '' }) {
  return (
    <div
      className={`grid w-full place-items-center border-2 border-edge bg-[repeating-linear-gradient(45deg,#262626,#262626_12px,#161616_12px,#161616_24px)] p-2 text-center font-semibold text-mute ${className}`}
      style={{ aspectRatio: ratio }}
    >
      <span>{label}</span>
    </div>
  )
}
