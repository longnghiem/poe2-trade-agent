import { useUtilsLinks } from '../hooks/useUtils'
import {
  linkListCls,
  marketPanelCls,
  mutedTextCls,
  sectionTitleCls,
  statusErrorTextCls,
  textLinkCls,
} from '../styles'

/** Links to poe.ninja's unique weapons for the league, and to Craft of Exile. */
export function TradeSiteLinks({ league }: { league: string }) {
  const linksQuery = useUtilsLinks(league)

  function body() {
    if (league === '' || linksQuery.isPending) return <p className={mutedTextCls}>No links yet.</p>
    if (linksQuery.isError) return <p className={statusErrorTextCls}>{linksQuery.error.message}</p>
    const links = linksQuery.data
    return (
      <ul className={linkListCls}>
        <li>
          <a className={textLinkCls} href={links.poe_ninja_url} target="_blank" rel="noreferrer">
            poe.ninja – unique weapons ({league})
          </a>
        </li>
        <li>
          <a
            className={textLinkCls}
            href={links.craft_of_exile_url}
            target="_blank"
            rel="noreferrer"
          >
            Craft of Exile
          </a>
        </li>
      </ul>
    )
  }

  return (
    <section className={marketPanelCls}>
      <h3 className={sectionTitleCls}>Other sites</h3>
      {body()}
    </section>
  )
}
