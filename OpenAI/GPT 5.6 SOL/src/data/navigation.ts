import type { NavigationLink } from '../types/content'
import { CONTACT_EMAIL } from './contact'

export const navigationLinks: NavigationLink[] = [
  { label: 'About', href: '#about' },
  { label: 'Price', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: `mailto:${CONTACT_EMAIL}` },
]
