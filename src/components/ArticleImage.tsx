import { useState } from 'react'
import fallbackImage from '../assets/climate.jpg'

function ArticleImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState('')
  const resolved = !src || src === failedSrc ? fallbackImage : src

  return (
    <img
      className={className}
      src={resolved}
      alt={alt}
      onError={() => {
        if (src && src !== fallbackImage) {
          setFailedSrc(src)
        }
      }}
    />
  )
}

export default ArticleImage
