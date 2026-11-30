export default function BrandMark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 192 192" aria-hidden="true">
      <rect width="192" height="192" rx="44" fill="#0E6B6B" />
      <circle cx="150" cy="44" r="40" fill="#4FB3B3" />
      <path d="M52 148V44h22l44 66V44h22v104h-22L74 82v66z" fill="#FAF8F4" stroke="#0E6B6B" strokeWidth="8" strokeLinejoin="round" paintOrder="stroke" />
    </svg>
  )
}
