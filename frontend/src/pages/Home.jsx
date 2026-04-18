import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import FilterSidebar from '../components/FilterSidebar'
import NovelList from '../components/NovelList'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const categories = [
  'Fiction',
  'Biography',
  'Self-Help',
  'Children',
  'Horror',
  'Business',
  'Religious',
]
const categoryQueryMap = {
  Fiction: ['Fiction', 'Romance', 'Mystery', 'Fantasy'],
  Biography: ['Biography', 'History', 'Religious'],
  Business: ['Business', 'Technology'],
  Horror: ['Horror', 'Thriller'],
  Children: ['Children', 'Comics'],
}

function Home() {
  const [novels, setNovels] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCategories, setShowCategories] = useState(false)
  const [categorySearch, setCategorySearch] = useState('')
  const [showPriceModal, setShowPriceModal] = useState(false)
  const [selectedBook, setSelectedBook] = useState(null)
  const [priceOffers, setPriceOffers] = useState([])
  const [isPriceLoading, setIsPriceLoading] = useState(false)
  const [priceError, setPriceError] = useState('')
  const isAllSelected = selectedCategory === 'All'
  const normalizedSearch = debouncedSearchTerm.trim().toLowerCase()
  const isHeroView = isAllSelected && normalizedSearch.length === 0

  const handleCategorySelect = (category) => {
    setSelectedCategory(category)
    setShowCategories(false)
    setCategorySearch('')
  }

  const handleBuyNow = async (book) => {
    try {
      setSelectedBook(book)
      setShowPriceModal(true)
      setIsPriceLoading(true)
      setPriceError('')
      setPriceOffers([])

      const endpoint = `${API_BASE_URL}/api/books/compare-prices?title=${encodeURIComponent(
        book.title
      )}&basePrice=${encodeURIComponent(book.price)}`
      const response = await fetch(endpoint)
      if (!response.ok) {
        throw new Error('Failed to fetch comparison prices')
      }
      const data = await response.json()
      const offers = Array.isArray(data.offers) ? data.offers : []
      setPriceOffers(offers)
    } catch (comparisonError) {
      setPriceError(comparisonError.message || 'Could not load price comparison.')
    } finally {
      setIsPriceLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  useEffect(() => {
    if (isHeroView) {
      return
    }

    const controller = new AbortController()
    const fetchBooksByQuery = async (query) => {
      const endpoint = `${API_BASE_URL}/api/books/search?q=${encodeURIComponent(query)}&limit=40&page=1`
      const response = await fetch(endpoint, { signal: controller.signal })
      if (!response.ok) {
        throw new Error('Failed to fetch books')
      }
      const data = await response.json()
      return Array.isArray(data) ? data : []
    }
    const mergeUniqueBooks = (booksList) => {
      const seen = new Set()
      return booksList.filter((book) => {
        if (!book?.id || seen.has(book.id)) {
          return false
        }
        seen.add(book.id)
        return true
      })
    }

    const fetchNovels = async () => {
      try {
        setIsLoading(true)
        setError('')

        let books = []

        if (selectedCategory === 'All') {
          books = await fetchBooksByQuery(normalizedSearch || 'novel')
        } else {
          const mappedCategories = categoryQueryMap[selectedCategory] || [selectedCategory]

          const searchedCategoryResults = await Promise.all(
            mappedCategories.map((category) =>
              fetchBooksByQuery(
                normalizedSearch ? `subject:${category} ${normalizedSearch}` : `subject:${category}`
              )
            )
          )
          books = mergeUniqueBooks(searchedCategoryResults.flat())

          // If category + search has no data, fallback to category-only fetch.
          if (books.length === 0 && normalizedSearch) {
            const categoryOnlyResults = await Promise.all(
              mappedCategories.map((category) => fetchBooksByQuery(`subject:${category}`))
            )
            books = mergeUniqueBooks(categoryOnlyResults.flat())
          }
        }

        // Final fallback keeps UI populated.
        if (books.length === 0 && normalizedSearch) {
          books = await fetchBooksByQuery(normalizedSearch)
        }
        if (books.length === 0) {
          books = await fetchBooksByQuery('novel')
        }

        setNovels(books)
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          try {
            const fallbackResponse = await fetch(`${API_BASE_URL}/api/novels`, {
              signal: controller.signal,
            })
            if (!fallbackResponse.ok) {
              throw new Error('Fallback fetch failed')
            }
            const fallbackData = await fallbackResponse.json()
            setNovels(Array.isArray(fallbackData) ? fallbackData : [])
            setError('')
          } catch {
            setError(fetchError.message || 'Something went wrong while fetching books.')
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchNovels()

    return () => controller.abort()
  }, [API_BASE_URL, isHeroView, normalizedSearch, selectedCategory])

  const filteredNovels = novels

  const normalizedCategorySearch = categorySearch.trim().toLowerCase()
  const filteredCategories = categories.filter((category) =>
    category.toLowerCase().includes(normalizedCategorySearch)
  )

  return (
    <div className="app">
      {!isHeroView && (
        <Navbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClearSearch={() => setSearchTerm('')}
        />
      )}
      <main className={`content-layout ${isHeroView ? 'content-layout--hero' : ''}`}>
        {!isAllSelected && (
          <FilterSidebar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        )}
        <section className={`novels-section ${isHeroView ? 'novels-section--hero' : ''}`}>
          {isHeroView ? (
            <div className="all-hero">
              <div className="all-hero__media" role="img" aria-label="Book store hero">
                <img
                  className="all-hero__image"
                  src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f"
                  alt="Book store"
                />
                <div className="all-hero__overlay" aria-hidden="true" />
                <div className="all-hero__content">
                  <h4 className="all-hero__title">Discover Your Next Favorite Book</h4>
                  <p className="all-hero__subtitle">
                    Explore thousands of stories across all genres
                  </p>
                  <button
                    type="button"
                    className="all-hero__cta"
                    onClick={() => setShowCategories(true)}
                  >
                    Browse Categories
                  </button>
                </div>
              </div>
            </div>
          ) : isLoading ? (
            <p className="empty-state">Loading novels...</p>
          ) : error ? (
            <p className="empty-state">{error}</p>
          ) : (
            <>
              <div className="novels-section__header">
                <div className="novels-section__header-left">
                  <button
                    type="button"
                    className="back-to-hero"
                    onClick={() => {
                      setSelectedCategory('All')
                      setSearchTerm('')
                    }}
                  >
                    ← Back
                  </button>
                </div>
                <p>{filteredNovels.length} items</p>
              </div>
              <NovelList
                novels={filteredNovels}
                searchTerm={normalizedSearch}
                onBuyNow={handleBuyNow}
              />
            </>
          )}
        </section>
      </main>
      {showCategories && (
        <div className="categories-modal-overlay" onClick={() => setShowCategories(false)}>
          <div
            className="categories-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="categories-modal__title">Categories</h3>
            <input
              className="categories-modal__search"
              placeholder="Search categories..."
              value={categorySearch}
              onChange={(event) => setCategorySearch(event.target.value)}
              autoFocus
            />
            <div className="categories-modal__dropdown" role="listbox" aria-label="Category list">
              {filteredCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`categories-modal__item ${
                    selectedCategory === category ? 'active' : ''
                  }`}
                  onClick={() => handleCategorySelect(category)}
                >
                  {category}
                </button>
              ))}
              {filteredCategories.length === 0 && (
                <div className="categories-modal__empty">No categories found.</div>
              )}
            </div>
          </div>
        </div>
      )}
      {showPriceModal && (
        <div className="price-modal-overlay" onClick={() => setShowPriceModal(false)}>
          <div className="price-modal" onClick={(event) => event.stopPropagation()}>
            <div className="price-modal__header">
              <h3 className="price-modal__title">{selectedBook?.title || 'Price Comparison'}</h3>
              <button
                type="button"
                className="price-modal__close"
                onClick={() => setShowPriceModal(false)}
              >
                ×
              </button>
            </div>
            {isPriceLoading ? (
              <p className="price-modal__state">Loading price comparison...</p>
            ) : priceError ? (
              <p className="price-modal__state">{priceError}</p>
            ) : priceOffers.length === 0 ? (
              <p className="price-modal__state">
                Fewer than 5 platforms available right now. Please try again later.
              </p>
            ) : (
              <div className="price-modal__list">
                {priceOffers.length < 5 && (
                  <p className="price-modal__state">
                    Only {priceOffers.length} platforms are available for this title right now.
                  </p>
                )}
                {priceOffers.map((offer, index) => (
                  <div key={`${offer.platform}-${offer.price}`} className="price-modal__item">
                    <div className="price-modal__item-main">
                      <p className="price-modal__platform">
                        {offer.platform}
                        {index === 0 && <span className="price-modal__best-deal">Best Deal</span>}
                      </p>
                    </div>
                    <div className="price-modal__item-sub">
                      <span>{offer.discount}</span>
                      <a
                        href={offer.buyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="price-modal__buy-link"
                      >
                        Buy Now
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Home
