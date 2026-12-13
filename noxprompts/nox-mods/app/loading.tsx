export default function L() { return <div className="list" aria-label="Loading">{[1,2,3,4,5,6].map(i => <div key={i} className="glass skeleton" />)}</div>; }
