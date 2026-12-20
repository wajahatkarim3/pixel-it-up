/** Custom tooltip: put it inside an element with className "tipped". Shows on hover and keyboard focus. */
export function Tip({ title, sub }: { title: string; sub?: string }) {
  return (
    <span className="tip" role="tooltip">
      <b>{title}</b>
      {sub && <small>{sub}</small>}
    </span>
  );
}
