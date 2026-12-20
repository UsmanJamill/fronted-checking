export function SearchBox({ initial }: { initial: string }) {
  return <form action="/search" className="fc-searchbox flex"><input type="text" name="q" defaultValue={initial} aria-label="Search" placeholder="Search for products" /><button type="submit" className="button button_primary">Search</button></form>;
}
