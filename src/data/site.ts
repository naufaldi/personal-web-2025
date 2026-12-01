export interface SocialLinks {
  github?: string
  twitter?: string
  linkedin?: string
  email?: string
  instagram?: string
  adplist?: string
}

export interface SiteConfig {
  name: string
  tagline: string
  bio: string
  socialLinks: SocialLinks
}

export const siteConfig: SiteConfig = {
  name: 'Naufaldi Rafif S.',
  tagline: 'Software Engineer & Mentor',
  bio: 'Software engineer focused on product systems, with deep frontend experience and growing backend ownership.',
  socialLinks: {
    github: 'https://github.com/naufaldi',
    twitter: 'https://twitter.com/f2aldi',
    linkedin: 'https://www.linkedin.com/in/naufaldirafif/',
    email: 'mailto:naufaldi.rafif@gmail.com',
    instagram: 'https://instagram.com/rafifsatriya',
    adplist: 'https://adplist.org/mentors/naufaldi-rafif-s',
  },
}
