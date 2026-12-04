// Everything the visitor or a search engine reads, per language.
// Edit the text here, then `node build.mjs`.

export const SITE = 'https://www.romain-laurent.fr'
export const EMAIL = 'dev@romain-laurent.fr'

// Public profiles: they tell Google these accounts are the same person as this site.
export const PROFILES = [
  'https://github.com/RomainLAU',
  'https://x.com/LeRoiAdibou',
  // 'https://www.linkedin.com/in/…',
]

export const pages = {
  fr: {
    lang: 'fr',
    locale: 'fr_FR',
    path: '/',
    title: 'Romain Laurent, développeur web front-end à Orléans',
    description:
      'Romain Laurent, développeur web front-end à Orléans. Je code depuis 2021, j’aime React et Figma, et je suis ouvert aux propositions.',
    ogTitle: 'Romain Laurent, développeur web front-end',
    ogDescription: 'Dev front à Orléans depuis 2021. React, Figma, et ouvert aux propositions.',
    ogImage: '/og/romain-laurent-fr.png',
    ogImageAlt: 'Romain Laurent, développeur web front-end à Orléans',
    jobTitle: 'Développeur web front-end',
    status: 'Disponible',
    note: `Salut, moi c’est Romain&nbsp;!
        Je suis développeur web front-end à Orléans
        et je code depuis 2021.
        J’aime le front,
        %REACT%
        et
        %FIGMA%.
        Et je suis ouvert aux propositions&nbsp;:
        %MAIL%`,
    sign: 'Ciao ! 👋',
    mailHint: 'Écrivez-moi&nbsp;!',
    githubHint: 'Mon code',
    tidy: 'Ranger ↺',
    tidyHint: 'Tout remettre en place',
    you: 'Vous',
    switchLabel: 'English',
    switchLang: 'en',
    clock: 'Orléans',
  },
  en: {
    lang: 'en',
    locale: 'en_GB',
    path: '/en',
    title: 'Romain Laurent, front-end web developer in Orléans, France',
    description:
      'Romain Laurent, front-end web developer based in Orléans, France. Coding since 2021, I love React and Figma, and I’m open to opportunities.',
    ogTitle: 'Romain Laurent, front-end web developer',
    ogDescription: 'Front-end dev in Orléans, France since 2021. React, Figma, and open to opportunities.',
    ogImage: '/og/romain-laurent-en.png',
    ogImageAlt: 'Romain Laurent, front-end web developer in Orléans, France',
    jobTitle: 'Front-end web developer',
    status: 'Available',
    note: `Hi, I’m Romain!
        I’m a front-end web developer in Orléans, France,
        and I’ve been coding since 2021.
        I love the front end,
        %REACT%
        and
        %FIGMA%.
        And I’m open to opportunities:
        %MAIL%`,
    sign: 'Ciao! 👋',
    mailHint: 'Email me!',
    githubHint: 'My code',
    tidy: 'Tidy up ↺',
    tidyHint: 'Put everything back',
    you: 'You',
    switchLabel: 'Français',
    switchLang: 'fr',
    clock: 'Orléans',
  },
}
