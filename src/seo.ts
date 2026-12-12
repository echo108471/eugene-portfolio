import pages from './pages.json'
import { github, linkedin } from './profile'

export type Page = keyof typeof pages
export const pageKeys = Object.keys(pages) as Page[]
export const site = 'https://eacholabs.com'
export const pathFor = (page: Page) => page === 'home' ? '/' : '/' + page

export function pageAt(path: string) {
  const cleanPath = path.replace(/\.html$/, '').replace(/\/$/, '') || '/'
  if (cleanPath === '/index') return 'home'
  return pageKeys.find(key => pathFor(key) === cleanPath)
}

const person = {
  '@type': 'Person',
  '@id': site + '/#eugene-cho',
  name: 'Eugene Cho',
  url: site + '/',
  jobTitle: 'Software Engineer',
  worksFor: { '@type': 'Organization', name: 'Sealing Technologies' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of California, Davis' },
  sameAs: [github, linkedin],
}

const website = {
  '@type': 'WebSite',
  '@id': site + '/#website',
  name: person.name,
  url: site + '/',
  author: { '@id': person['@id'] },
}

function metadata(page: Page) {
  const { name, title, description, subtitle } = pages[page]
  const url = site + pathFor(page)
  const image = site + (page === 'home' ? '/og.png' : '/og/' + page + '.png')
  const alt = [name, subtitle, page === 'home' ? '' : person.name].filter(Boolean).join(' — ')
  const meta = {
    description,
    'og:url': url,
    'og:title': title,
    'og:description': description,
    'og:image': image,
    'og:image:secure_url': image,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': alt,
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': alt,
  }
  const author = { '@id': person['@id'] }
  const home = page === 'home'
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: person.name, item: site + '/' },
      { '@type': 'ListItem', position: 2, name, item: url },
    ],
  }
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      website,
      person,
      {
        '@type': home ? 'ProfilePage' : page === 'experience' ? 'AboutPage' : 'WebPage',
        '@id': url + '#page',
        url, name: title, description, image, author,
        isPartOf: { '@id': website['@id'] },
        mainEntity: home || page === 'experience' ? author : {
          '@type': 'CreativeWork', name, description, genre: 'Software',
          ...(page === 'cattlelog' ? { contributor: author } : { creator: author }),
        },
        ...(!home && { breadcrumb: breadcrumbs }),
      },
    ],
  }
  return { title, url, meta, schema: JSON.stringify(schema).replace(/</g, '\\u003c') }
}

// Use the same tags on first load and when following a link within the portfolio.
export function pageHead(page: Page) {
  const { title, url, meta, schema } = metadata(page)
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return [
    '<title data-page>' + escape(title) + '</title>',
    '<link data-page rel="canonical" href="' + url + '" />',
    ...Object.entries(meta).map(([key, value]) =>
      '<meta data-page ' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '" content="' + escape(value) + '" />'),
    '<script data-page type="application/ld+json">' + schema + '</script>',
  ].join('\n    ')
}

export function updateHead(page: Page) {
  document.head.querySelectorAll('[data-page]').forEach(element => element.remove())
  document.head.insertAdjacentHTML('beforeend', pageHead(page))
}
