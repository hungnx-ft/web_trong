import list from '../../content/categories.json'

export type Category = { slug: string, name: string, label: string, hidden?: boolean }

export const categories = list as Category[]
export const visibleCategories = categories.filter(category => !category.hidden)
export const findCategory = (slug: string) => categories.find(category => category.slug === slug)
