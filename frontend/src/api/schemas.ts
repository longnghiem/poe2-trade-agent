import { z } from 'zod'

/** A user as the API returns it; matches `UserPublic` in backend/app/models/user.py. */
export const userSchema = z.object({
  id: z.string(),
  username: z.string(),
})
export type User = z.infer<typeof userSchema>

/** The login answer; matches `Token` in backend/app/models/user.py. */
export const tokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
})
export type Token = z.infer<typeof tokenSchema>

/** A trade stat from `GET /mods`; matches `ModPublic` in backend/app/models/mod.py. `source` is the part of `id` before the dot, e.g. `explicit`. */
export const modSchema = z.object({
  id: z.string(),
  text: z.string(),
  source: z.string(),
})
export type Mod = z.infer<typeof modSchema>

/** One mod condition; matches `ModFilter` in backend/app/models/trade.py. */
export const modFilterSchema = z.object({
  stat_id: z.string(),
  label: z.string(),
  min: z.number().nullable(),
  max: z.number().nullable(),
  weight: z.number().nullable(),
})
export type ModFilter = z.infer<typeof modFilterSchema>

/** A group of mod conditions; matches `StatGroup` in backend/app/models/trade.py, and `type` matches its `StatGroupType`. */
export const statGroupSchema = z.object({
  type: z.enum(['and', 'count', 'weight']),
  min: z.number().nullable(),
  max: z.number().nullable(),
  mod_filters: z.array(modFilterSchema),
})
export type StatGroup = z.infer<typeof statGroupSchema>

/** The value of one item filter, e.g. a required level of at most 30; matches `FilterValue` in backend/app/models/trade.py. */
export const filterValueSchema = z.object({
  min: z.number().nullable(),
  max: z.number().nullable(),
})
export type FilterValue = z.infer<typeof filterValueSchema>

/** A trade search without the league; matches `TradeSearch` in backend/app/models/trade.py, and `status_option` matches its `StatusOption`. */
export const tradeSearchSchema = z.object({
  // Free text for the trade site's search box, e.g. "Obliterator Bow".
  search_text: z.string().nullable(),
  category: z.string().nullable(),
  // The trade site's rarity id, e.g. `unique`.
  rarity: z.string().nullable(),
  // The trade site's Corrupted filter: `true` is Yes, `false` is No, `null` is Any.
  corrupted: z.boolean().nullable(),
  stat_groups: z.array(statGroupSchema),
  status_option: z.enum(['available', 'securable', 'any']),
  max_price: z.number().nullable(),
  price_currency: z.string().nullable(),
  // By filter group and filter, e.g. `{ req_filters: { lvl: { min: null, max: 30 } } }`.
  item_filters: z.record(z.string(), z.record(z.string(), filterValueSchema)),
})
export type TradeSearch = z.infer<typeof tradeSearchSchema>

/** A saved template; matches `TemplatePublic` in backend/app/models/template.py. */
export const templateSchema = tradeSearchSchema.extend({
  id: z.string(),
  owner_id: z.string(),
  name: z.string(),
  folder: z.string().nullable(),
  tags: z.array(z.string()),
  is_public: z.boolean(),
  is_favorite: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
})
export type Template = z.infer<typeof templateSchema>

/** A public template in the library; matches `LibraryTemplatePublic` in backend/app/models/template.py. */
export const libraryTemplateSchema = templateSchema.extend({
  owner_username: z.string(),
  vote_count: z.number(),
  voted_by_me: z.boolean(),
})
export type LibraryTemplate = z.infer<typeof libraryTemplateSchema>

/** A link to the trade site; matches `TradeLinkResponse` in backend/app/models/trade.py. */
export const tradeLinkSchema = z.object({
  url: z.string(),
})
export type TradeLink = z.infer<typeof tradeLinkSchema>

/** A pasted trade-site link, read back; matches `ParsedTradeUrl` in backend/app/models/trade.py. */
export const parsedTradeUrlSchema = z.object({
  league: z.string(),
  search: tradeSearchSchema,
  skipped: z.array(z.string()),
})
export type ParsedTradeUrl = z.infer<typeof parsedTradeUrlSchema>

/** The league names from `GET /leagues` (`read_leagues` in backend/app/api/routes/leagues.py). */
export const leaguesSchema = z.array(z.string())

/** A user's markdown note; matches `NotePublic` in backend/app/models/note.py. */
export const noteSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
})
export type Note = z.infer<typeof noteSchema>

/** The six Divine, Exalted and Chaos ratios of a league; matches `CurrencyRatios` in backend/app/models/market.py. */
export const currencyRatiosSchema = z.object({
  league: z.string(),
  divine_to_exalted: z.number(),
  exalted_to_divine: z.number(),
  divine_to_chaos: z.number(),
  chaos_to_divine: z.number(),
  exalted_to_chaos: z.number(),
  chaos_to_exalted: z.number(),
  // When the backend read the numbers from poe.ninja, as an ISO date-time in UTC.
  fetched_at: z.string(),
})
export type CurrencyRatios = z.infer<typeof currencyRatiosSchema>

/** Links to other trade sites for a league; matches `UtilsLinks` in backend/app/models/market.py. */
export const utilsLinksSchema = z.object({
  poe_ninja_url: z.string(),
  craft_of_exile_url: z.string(),
})
export type UtilsLinks = z.infer<typeof utilsLinksSchema>

/** poe.ninja's unique categories; matches `UniqueType` in backend/app/models/market.py. */
export const uniqueTypeSchema = z.enum([
  'UniqueWeapons',
  'UniqueArmours',
  'UniqueAccessories',
  'UniqueFlasks',
  'UniqueJewels',
  'UniqueCharms',
  'UniqueTablets',
])
export type UniqueType = z.infer<typeof uniqueTypeSchema>

/** One unique on one base type; matches `UniquePrice` in backend/app/models/market.py. */
export const uniquePriceSchema = z.object({
  // The name and the base type, e.g. "Redbeak Shortsword"; unique within a category.
  item_name: z.string(),
  name: z.string(),
  base_type: z.string(),
  icon: z.string().nullable(),
  price_divine: z.number(),
  // Listings on the trade site, not sales.
  listing_count: z.number(),
  // price_divine × listing_count, in Divine Orbs.
  market_value: z.number(),
  // The price change over the last 7 days, in %.
  change_7d: z.number().nullable(),
})
export type UniquePrice = z.infer<typeof uniquePriceSchema>

/** A unique whose price may depend strongly on one mod's roll; matches `PriceRangeCandidate` in backend/app/models/market.py. */
export const priceRangeCandidateSchema = z.object({
  // The name and the base type, e.g. "Rite of Passage Golden Charm"; the trade links search for it.
  item_name: z.string(),
  name: z.string(),
  unique_type: uniqueTypeSchema,
  // The mod whose roll matters, with its range, e.g. "+(10-20) to Strength".
  mod_text: z.string(),
  roll_low: z.number(),
  roll_high: z.number(),
  score: z.number(),
  // poe.ninja's one price for every roll, in Divine Orbs.
  price_divine: z.number(),
  listing_count: z.number(),
  // The trade links for a low and a high roll; null when the mod can't be searched by one roll.
  worst_url: z.string().nullable(),
  best_url: z.string().nullable(),
  worst_max: z.number().nullable(),
  best_min: z.number().nullable(),
})
export type PriceRangeCandidate = z.infer<typeof priceRangeCandidateSchema>

/** What the page sends to save a confirmed price range; matches `ConfirmedPriceRangeIn` in backend/app/models/confirmed_range.py. */
export const confirmedPriceRangeInputSchema = z.object({
  league: z.string(),
  item_name: z.string(),
  mod_text: z.string(),
  // The cheapest low roll and the cheapest high roll the user saw on the trade site.
  low_price: z.number(),
  high_price: z.number(),
  currency: z.enum(['divine', 'exalted', 'chaos']),
  note: z.string().nullable(),
})
export type ConfirmedPriceRangeInput = z.infer<typeof confirmedPriceRangeInputSchema>

/** A saved confirmed price range; matches `ConfirmedPriceRangePublic` in backend/app/models/confirmed_range.py. */
export const confirmedPriceRangeSchema = confirmedPriceRangeInputSchema.extend({
  id: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
})
export type ConfirmedPriceRange = z.infer<typeof confirmedPriceRangeSchema>
