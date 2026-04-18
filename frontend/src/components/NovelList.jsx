import NovelCard from './NovelCard'

function NovelList({ novels, searchTerm, onBuyNow }) {
  if (novels.length === 0) {
    return <p className="empty-state">No results found.</p>
  }

  return (
    <section className="novel-grid">
      {novels.map((novel) => (
        <NovelCard
          key={novel.id}
          novel={novel}
          searchTerm={searchTerm}
          onBuyNow={onBuyNow}
        />
      ))}
    </section>
  )
}

export default NovelList
