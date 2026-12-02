const ITEMS = ['Nowe shorty', 'MMA / PRIME', 'TikTok LIVE', 'Generator memów', 'Quizy społeczności', 'Freak Fight', 'Backstage', 'Ankiety'];
export default function Ticker() {
  const row = [...ITEMS, ...ITEMS];
  return <div className="ticker" aria-hidden="true"><div className="ticker__track">{row.map((x, i) => <span key={i}>{x} <b>◆</b></span>)}</div></div>;
}
