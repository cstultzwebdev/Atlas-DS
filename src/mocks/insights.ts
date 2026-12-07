import type { History, SubmissionStats } from '@/features/insights/schemas';

/**
 * Insights data, served by the mock API. Every number is copied from the cited source
 * (checked Dec 2026); percentages are the source's own, or count ÷ total rounded to 0.1.
 * Don't add a figure without a source.
 */
export const submissionStats: SubmissionStats = {
  datasets: [
    {
      id: 'worlds-2023-finishes',
      title: 'How black belts finished at the 2023 Worlds',
      description:
        'Share of the 47 submissions in black-belt quarterfinals through finals, men and women combined.',
      labelName: 'Submission',
      valueLabel: 'Share of submissions',
      ordered: true, // ranked, with "All other submissions" kept last
      source: 'IBJJF, “2023 World Championships Submission Breakdown” (June 2023)',
      sourceUrl: 'https://ibjjf.com/news/2023-world-championships-submission-breakdown',
      items: [
        { label: 'Choke from the back', percent: 44.7, count: 21, of: 47 },
        { label: 'Armbar', percent: 21.3, count: 10, of: 47 },
        { label: 'Triangle', percent: 8.5, count: 4, of: 47 },
        { label: 'All other submissions', percent: 25.5, count: 12, of: 47 },
      ],
    },
    {
      id: 'worlds-sub-rate',
      title: 'Worlds matches won by submission',
      description:
        'Adult male black belt division, IBJJF World Championship, by year. BJJ Heroes has no 2020 figure.',
      labelName: 'Year',
      valueLabel: 'Matches won by submission',
      ordered: true, // chronological
      source: 'BJJ Heroes, “IBJJF World Championships 2022 Statistics”',
      sourceUrl: 'https://bjjheroes.com/?p=12800',
      items: [
        { label: '2017', percent: 26.4, count: 54, of: 204 },
        { label: '2018', percent: 35.6, count: 52, of: 146 },
        { label: '2019', percent: 33.7, count: 54, of: 160 },
        { label: '2021', percent: 32.1, count: 54, of: 168 },
        { label: '2022', percent: 35.2, count: 67, of: 190 },
      ],
    },
  ],
};

export const history: History = {
  events: [
    {
      id: 'maeda-arrives',
      date: '1914',
      dateTime: '1914-11',
      title: 'Mitsuyo Maeda brings judo to Brazil',
      description:
        'Maeda, a Kodokan judoka known as “Conde Koma”, arrives in Brazil after years of touring the world, and later settles in Belém, in the north.',
      tag: 'Origins',
    },
    {
      id: 'carlos-learns',
      date: '1917',
      dateTime: '1917',
      title: 'A teenage Carlos Gracie starts training',
      description:
        'In Belém, Carlos Gracie sees one of Maeda’s demonstrations and begins learning, taught by Maeda or his student Jacyntho Ferro.',
      tag: 'Origins',
    },
    {
      id: 'first-academy',
      date: '1925',
      dateTime: '1925',
      title: 'The first Gracie academy opens in Rio',
      description:
        'Carlos opens the family’s first jiu-jitsu academy in Rio de Janeiro. His first students are his younger brothers, including Hélio.',
      tag: 'Growth',
    },
    {
      id: 'kimura-helio',
      date: 'Oct 1951',
      dateTime: '1951-10-23',
      title: 'Hélio Gracie vs. Masahiko Kimura',
      description:
        'At the Maracanã Stadium, judo great Kimura beats Hélio with a shoulder lock that jiu-jitsu now calls the kimura.',
      tag: 'Competition',
    },
    {
      id: 'ufc-1',
      date: 'Nov 1993',
      dateTime: '1993-11-12',
      title: 'Royce Gracie wins UFC 1',
      description:
        'In Denver, Royce submits three opponents in one night, introducing Brazilian jiu-jitsu to a worldwide audience. The event was co-created by his brother Rorion.',
      tag: 'Growth',
    },
    {
      id: 'first-worlds',
      date: 'Feb 1996',
      dateTime: '1996-02',
      title: 'The first World Jiu-Jitsu Championship',
      description:
        'The first Mundial is held at the Tijuca Tênis Clube in Rio de Janeiro. It becomes the sport’s most prestigious gi tournament.',
      tag: 'Competition',
    },
    {
      id: 'first-adcc',
      date: 'Mar 1998',
      dateTime: '1998-03',
      title: 'ADCC launches in Abu Dhabi',
      description:
        'Sheikh Tahnoun bin Zayed founds the ADCC Submission Fighting World Championship to test every grappling style under one no-gi ruleset.',
      tag: 'Competition',
    },
    {
      id: 'worlds-long-beach',
      date: '2007',
      dateTime: '2007',
      title: 'The Worlds move to the United States',
      description:
        'The World Championship leaves Brazil for the first time, to California State University, Long Beach, where it has been held since.',
      tag: 'Growth',
    },
    {
      id: 'heel-hooks-legal',
      date: 'Jan 2021',
      dateTime: '2021-01-01',
      title: 'IBJJF legalizes heel hooks in no-gi',
      description:
        'Heel hooks and knee reaping become legal for adult brown and black belts in IBJJF no-gi. The first IBJJF heel hook finish comes that March at the Dallas No-Gi Open.',
      tag: 'Rules',
    },
    {
      id: 'worlds-2023-finals',
      date: 'Jun 2023',
      dateTime: '2023-06',
      title: 'Both open-class finals end by submission',
      description:
        'For the first time in World Championship history, the men’s and women’s black-belt open-class finals are both won by submission.',
      tag: 'Competition',
    },
  ],
  sources: [
    {
      title: 'Wikipedia: Brazilian jiu-jitsu',
      url: 'https://en.wikipedia.org/wiki/Brazilian_jiu-jitsu',
    },
    { title: 'Wikipedia: Judo in Brazil', url: 'https://en.wikipedia.org/wiki/Judo_in_Brazil' },
    { title: 'Graciemag: A brief history of BJJ', url: 'https://www.graciemag.com/?p=406' },
    {
      title: 'Wikipedia: Kimura vs. Hélio Gracie',
      url: 'https://en.wikipedia.org/wiki/Masahiko_Kimura_vs._H%C3%A9lio_Gracie',
    },
    { title: 'Wikipedia: UFC 1', url: 'https://en.wikipedia.org/wiki/UFC_1' },
    {
      title: 'Wikipedia: World IBJJF Championship',
      url: 'https://en.wikipedia.org/wiki/World_IBJJF_Jiu-Jitsu_Championship',
    },
    {
      title: 'The National: 25 years of ADCC',
      url: 'https://thenationalnews.com/weekend/2023/09/29/abu-dhabi-combat-club-25-years',
    },
    {
      title: 'FloGrappling: new IBJJF heel hook rules',
      url: 'https://flograppling.com/articles/6856722-the-new-ibjjf-rules-for-heel-hooks-and-leg-reaping-in-2021',
    },
    {
      title: 'IBJJF: 2023 Worlds submission breakdown',
      url: 'https://ibjjf.com/news/2023-world-championships-submission-breakdown',
    },
  ],
};
