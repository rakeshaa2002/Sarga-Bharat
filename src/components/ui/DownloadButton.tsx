import { Download as DownloadIcon } from 'lucide-react'
import type { Download } from '../../data/downloads'
import { ButtonLink } from './Button'

interface DownloadButtonProps {
  file: Download
  /** visible wording; the file's name and size are always announced to screen readers */
  label?: string
  variant?: 'primary' | 'secondary' | 'outline-light'
  size?: 'md' | 'lg'
  className?: string
}

/** Button that saves one of the site's PDFs. */
export function DownloadButton({ file, label = 'Download PDF', variant, size, className = '' }: DownloadButtonProps) {
  return (
    <ButtonLink href={file.href} download={file.fileName} variant={variant} size={size} className={`group/dl ${className}`}>
      <DownloadIcon aria-hidden="true" className="size-[18px] transition-transform duration-300 group-hover/dl:translate-y-0.5" strokeWidth={2} />
      {label}
      <span className="sr-only">
        : {file.title}, PDF, {file.size}
      </span>
    </ButtonLink>
  )
}
