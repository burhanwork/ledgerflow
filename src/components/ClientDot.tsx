import { initials } from '../lib/initials'

interface ClientDotProps {
  name: string
  color: string
  size?: number
  className?: string
}

// Rounded initials chip used in tables, rows, and headers.
export function ClientDot({ name, color, size = 28, className = 'client-dot' }: ClientDotProps) {
  return (
    <span
      className={className}
      style={{ background: color, width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials(name)}
    </span>
  )
}
