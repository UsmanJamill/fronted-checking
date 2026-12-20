export function Badge({ off, soldOut }: { off: number; soldOut: boolean }) {
  return soldOut ? <span className="badge is-out">Sold out</span> : off > 0 ? <span className="badge">-{off}%</span> : null;
}
