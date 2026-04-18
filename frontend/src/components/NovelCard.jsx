import { useRef, useState } from 'react'

function NovelCard({ novel, searchTerm, onBuyNow }) {
  const [isFlipped, setIsFlipped] = useState(false)
  const [frontImageError, setFrontImageError] = useState(false)
  const [backImageError, setBackImageError] = useState(false)
  const swipeStartXRef = useRef(null)
  const formattedPrice = novel.price.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  })
  const titleLower = novel.title.toLowerCase()
  const hasMatch = searchTerm && titleLower.includes(searchTerm)
  const matchStart = hasMatch ? titleLower.indexOf(searchTerm) : -1
  const matchEnd = hasMatch ? matchStart + searchTerm.length : -1

  const titleView = hasMatch ? (
    <>
      {novel.title.slice(0, matchStart)}
      <mark className="novel-card__highlight">
        {novel.title.slice(matchStart, matchEnd)}
      </mark>
      {novel.title.slice(matchEnd)}
    </>
  ) : (
    novel.title
  )
  const isHttpUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value)
  const frontCoverCandidate = novel.frontCover || novel.thumbnail || novel.image
  const backCoverCandidate = novel.backCover || novel.frontCover || novel.thumbnail || novel.image
  const frontCoverSrc = !frontImageError && isHttpUrl(frontCoverCandidate) ? frontCoverCandidate : ''
  const backCoverSrc = !backImageError && isHttpUrl(backCoverCandidate) ? backCoverCandidate : ''
  const authorName = Array.isArray(novel.authors) && novel.authors.length > 0
    ? novel.authors[0]
    : 'Unknown Author'

  const handlePointerDown = (event) => {
    swipeStartXRef.current = event.clientX
  }

  const handlePointerUp = (event) => {
    if (swipeStartXRef.current === null) {
      return
    }
    const deltaX = event.clientX - swipeStartXRef.current
    if (deltaX <= -40) {
      setIsFlipped(true)
    } else if (deltaX >= 40) {
      setIsFlipped(false)
    }
    swipeStartXRef.current = null
  }

  return (
    <article className="novel-card">
      <div
        className={`novel-card__cover-frame ${isFlipped ? 'is-flipped' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div className="novel-card__cover-inner">
          <div className="novel-card__face novel-card__face--front">
            {frontCoverSrc ? (
              <img
                className="novel-card__image"
                src={frontCoverSrc}
                alt={`${novel.title} front cover`}
                onError={() => setFrontImageError(true)}
              />
            ) : (
              <div className="novel-card__placeholder">No Front Cover</div>
            )}
          </div>
          <div className="novel-card__face novel-card__face--back">
            {backCoverSrc ? (
              <img
                className="novel-card__image"
                src={backCoverSrc}
                alt={`${novel.title} back cover`}
                onError={() => setBackImageError(true)}
              />
            ) : (
              <div className="novel-card__placeholder">No Back Cover</div>
            )}
          </div>
        </div>
      </div>

      <div className="novel-card__content">
        <div className="novel-card__meta">
          <span className="novel-card__author">{authorName}</span>
        </div>
        <div className="novel-card__top">
          <h3 className="novel-card__title">{titleView}</h3>
          <p className="novel-card__price">{formattedPrice}</p>
        </div>
        <p className="novel-card__category">{novel.category}</p>
        <button
          type="button"
          className="novel-card__buy-button"
          onClick={() => onBuyNow?.(novel)}
        >
          Buy Now
        </button>
      </div>
    </article>
  )
}

export default NovelCard
