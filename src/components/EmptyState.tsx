interface EmptyStateProps {
  icon?: string
  title: string
  note?: string
}

export function EmptyState({ icon = '📄', title, note }: EmptyStateProps) {
  return (
    <div className="empty">
      <div className="empty-ic">{icon}</div>
      <b>{title}</b>
      {note ? <div>{note}</div> : null}
    </div>
  )
}
