import { useSearchParams } from 'react-router-dom'

/**
 * The item category picked in the Library's sidebar, kept in the address (`/library?category=armour.boots`), so the
 * sidebar and the page both read it, and Back and reload keep it. An empty text means all categories.
 */
export function useLibraryCategory() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') ?? ''

  /** Picks a category; the empty text (all categories) leaves `category` out of the address. */
  const setCategory = (newCategory: string) => {
    const params = new URLSearchParams(searchParams)
    if (newCategory === '') params.delete('category')
    else params.set('category', newCategory)
    setSearchParams(params)
  }

  return { category, setCategory }
}
