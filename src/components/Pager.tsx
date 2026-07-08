interface PagerProps {
  page: number
  pageCount: number
  totalItems: number
  pageSize: number
  onPage: (page: number) => void
}

// Compact pagination footer with numbered buttons.
export function Pager({ page, pageCount, totalItems, pageSize, onPage }: PagerProps) {
  if (pageCount <= 1) {
    return (
      <div className="pager">
        <span>{totalItems} total</span>
      </div>
    )
  }

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)
  const numbers = Array.from({ length: pageCount }, (_, index) => index + 1)

  return (
    <div className="pager">
      <span>
        {from}–{to} of {totalItems}
      </span>
      <div className="pager-btns">
        <button
          className="pager-btn"
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          ‹
        </button>
        {numbers.map((number) => (
          <button
            key={number}
            className={`pager-btn ${number === page ? 'active' : ''}`}
            onClick={() => onPage(number)}
          >
            {number}
          </button>
        ))}
        <button
          className="pager-btn"
          onClick={() => onPage(page + 1)}
          disabled={page === pageCount}
          aria-label="Next page"
        >
          ›
        </button>
      </div>
    </div>
  )
}
