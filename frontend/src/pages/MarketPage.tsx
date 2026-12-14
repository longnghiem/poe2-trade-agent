import { CurrencyRatiosPanel } from '../components/CurrencyRatiosPanel'
import { PriceConverter } from '../components/PriceConverter'
import { TradeSiteLinks } from '../components/TradeSiteLinks'
import { useCurrencyRatios } from '../hooks/useUtils'
import { useLeague } from '../league/useLeague'
import { hintTextCls, marketSectionsCls } from '../styles'

/** The Utils page's Market tab: currency ratios, a converter and links for the league picked in the sidebar. */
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
    </>
  )
}
