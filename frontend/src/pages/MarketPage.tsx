import { ConfirmedRangesList } from '../components/ConfirmedRangesList'
import { CurrencyRatiosPanel } from '../components/CurrencyRatiosPanel'
import { PopularUniques } from '../components/PopularUniques'
import { PriceConverter } from '../components/PriceConverter'
import { PriceRangeCandidates } from '../components/PriceRangeCandidates'
import { TradeSiteLinks } from '../components/TradeSiteLinks'
import { useCurrencyRatios } from '../hooks/useUtils'
import { useLeague } from '../league/useLeague'
import { hintTextCls, marketSectionsCls } from '../styles'

/** The Utils page's Market tab for the league picked in the sidebar: currency ratios, a converter, links, the
 * popular uniques, the price-range candidates and your confirmed list. */
export function MarketPage() {
  const { league } = useLeague()
  // The converter needs the ratios; it shares the ratios panel's request.
  const { data: ratios } = useCurrencyRatios(league)

  return (
    <>
      <p className={hintTextCls}>
        {league === '' ? 'No league picked.' : `Prices in ${league}.`} Data: poe.ninja.
      </p>
      <div className={marketSectionsCls}>
        <CurrencyRatiosPanel league={league} />
        {ratios && <PriceConverter ratios={ratios} />}
        <TradeSiteLinks league={league} />
      </div>
      <PopularUniques league={league} />
      <PriceRangeCandidates league={league} />
      <ConfirmedRangesList league={league} />
    </>
  )
}
