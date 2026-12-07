import { CHANNELS, peso, summarize } from '../lib/format'

export default function Channels({ title, sales }) {
  const { channels, total } = summarize(sales)

  return (
    <>
      <h2>{title}</h2>
      <dl className="card channels">
        {CHANNELS.map((c) => (
          <div key={c}>
            <dt>{c}</dt>
            <dd>{peso(channels[c])}</dd>
            <span className="meter" aria-hidden="true">
              <i style={{ width: `${total ? (channels[c] / total) * 100 : 0}%` }} />
            </span>
          </div>
        ))}
      </dl>
    </>
  )
}
