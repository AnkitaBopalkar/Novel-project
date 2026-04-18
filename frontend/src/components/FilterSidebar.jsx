const categories = [
  'Fiction',
  'Biography',
  'Self-Help',
  'Children',
  'Horror',
  'Business',
  'Religious',
]

function FilterSidebar({ selectedCategory, onSelectCategory }) {
  return (
    <aside className="sidebar">
      <h2 className="sidebar__heading">Categories</h2>
      <ul className="sidebar__list">
        {categories.map((category) => (
          <li key={category}>
            <button
              type="button"
              className={`sidebar__button ${
                selectedCategory === category ? 'active' : ''
              }`}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default FilterSidebar
