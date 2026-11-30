export default function ListStatus({ items, error, text }: {
  items: unknown[] | null
  error: boolean
  text: { loading: string; error: string; empty: string }
}) {
  return <p className="section-status" role="status">{items ? text.empty : error ? text.error : text.loading}</p>
}
