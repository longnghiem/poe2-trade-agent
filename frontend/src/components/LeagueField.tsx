import { hintTextCls, inputCls, labelCls, mutedTextCls, selectCls } from '../styles'

interface LeagueFieldProps {
  league: string
  /** The current leagues; empty if they couldn't be loaded. */
  leagues: string[]
  isLoading: boolean
  onChange: (league: string) => void
}

/** The league to search in: a dropdown of the current leagues, or a text box if the list couldn't be loaded. */
export function LeagueField({ league, leagues, isLoading, onChange }: LeagueFieldProps) {
  if (isLoading) {
    return <p className={mutedTextCls}>Loading leagues...</p>
  }
  if (leagues.length === 0) {
    return (
      <label className={labelCls}>
        League
        <input
          className={inputCls}
          value={league}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. Runes of Aldur"
          required
        />
        <span className={hintTextCls}>
          The league list couldn't be loaded. Type the league as the trade site names it.
        </span>
      </label>
    )
  }
  return (
    <label className={labelCls}>
      League
      <select className={selectCls} value={league} onChange={(e) => onChange(e.target.value)}>
        {leagues.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
