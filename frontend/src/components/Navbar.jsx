function Navbar({ searchTerm, onSearchChange, onClearSearch }) {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__title-wrap">
          <h1 className="navbar__title">Novel Listing Website</h1>
          <p className="navbar__subtitle">Discover stories by category</p>
        </div>
        <div className="navbar__search-wrap">
          <input
            type="text"
            className="navbar__search"
            placeholder="Search novels..."
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchTerm ? (
            <button
              type="button"
              className="navbar__clear"
              onClick={onClearSearch}
              aria-label="Clear search"
            >
              ❌
            </button>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export default Navbar
