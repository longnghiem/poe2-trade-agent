import { useLeague } from '../league/useLeague'
import { headerInputCls, headerSelectCls } from '../styles'

/** The league that searches open in, in the header: a dropdown, or a text box if the list couldn't be loaded. */
export function LeagueSelect() {
  const { league, setLeague, leagues, isLoading } = useLeague()

  if (isLoading) {
    return (
      <select className={headerSelectCls} aria-label="League" disabled>
        <option>Loading leagues...</option>
      </select>
    )
  }
  if (leagues.length === 0) {
    return (
      <input
        className={headerInputCls}
        aria-label="League"
        title="The league list couldn't be loaded. Type the league as the trade site names it."
        value={league}
        onChange={(e) => setLeague(e.target.value)}
        placeholder="League, e.g. Standard"
      />
    )
  }
  return (
    <select
      className={headerSelectCls}
      aria-label="League"
      title="The league that searches open in"
      value={league}
      onChange={(e) => setLeague(e.target.value)}
    >
      {leagues.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  )
}
