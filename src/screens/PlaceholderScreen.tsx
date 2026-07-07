interface PlaceholderScreenProps {
  title: string
  note: string
}

export function PlaceholderScreen({ title, note }: PlaceholderScreenProps) {
  return (
    <div className="screen">
      <div className="toprow">
        <h1>{title}</h1>
      </div>
      <p className="empty">{note}</p>
    </div>
  )
}
