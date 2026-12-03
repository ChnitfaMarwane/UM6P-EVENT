/**
 * Sample UM6P campus events matching the TP-6 collection schema:
 * {
 *   img: urlImage,
 *   title: "Concert de fin d'année",
 *   description: "...",
 *   date: "2024-07-01T18:00:00Z",
 *   isFree: true / false,
 *   Price: 100,
 *   yesVotes: 0,
 *   noVotes: 0,
 *   createdAt: "...",
 *   updatedAt: "..."
 * }
 */
export const SAMPLE_EVENTS = [
  {
    img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    title: 'UM6P Science Week & Tech Summit',
    description:
      "Une semaine dédiée à l'innovation scientifique, à l'intelligence artificielle et aux conférences internationales sur le campus de Benguerir.",
    date: '2026-12-18T09:30:00Z',
    isFree: true,
    Price: 0,
    yesVotes: 48,
    noVotes: 4
  },
  {
    img: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80',
    title: "Concert de fin d'année universitaire",
    description:
      "Un concert exceptionnel en plein air avec des groupes étudiants et invités spéciaux pour célébrer la fin du semestre à l'amphithéâtre UM6P.",
    date: '2026-12-26T19:00:00Z',
    isFree: false,
    Price: 100,
    yesVotes: 82,
    noVotes: 15
  },
  {
    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
    title: 'Hackathon GreenTech & Smart Campus 48h',
    description:
      'Compétition intensive de 48 heures par équipes inter-filières pour prototyper des solutions durables destinées au campus intelligent.',
    date: '2027-01-15T14:00:00Z',
    isFree: true,
    Price: 0,
    yesVotes: 64,
    noVotes: 9
  },
  {
    img: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80',
    title: 'Tournoi Inter-Universités UM6P Cup',
    description:
      'Grand tournoi sportif (football, basketball, padel et e-sport) réunissant les étudiants de Benguerir, Rabat et des écoles partenaires.',
    date: '2027-02-06T10:00:00Z',
    isFree: false,
    Price: 50,
    yesVotes: 53,
    noVotes: 11
  }
]
