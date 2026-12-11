import { apiUrl } from '../utils/api';

export const DEFAULT_SURPRISES = [
  {
    id: 'gift-1',
    label: 'Surprise 01',
    ribbonColor: '#F2A7D5',
    title: 'Namma Midnight Stargazing Pass 🌌',
    message:
      'Indha rendu photos paakkumbodhu un sirippu dhaan modhala nyabagam varudhu! Warm blanket, namma playlist, phone ellam side-la vechittu night sky paathute pesura oru cozy date pass idhu! 💗✨',
    badge: 'Starlight Memory',
    defaultPhoto1: apiUrl('/api/private/media/surprises/surprise-01.jpg'),
    defaultPhoto2: apiUrl('/api/private/media/surprises/surprise-02.jpg'),
  },
  {
    id: 'gift-2',
    label: 'Surprise 02',
    ribbonColor: '#B99AFF',
    title: 'Unlimited Warm Hugs Token 🫂',
    message:
      'Unna romba miss pannura days-layum, tired-a irukkura nerathulayum indha coupon use pannikalam—unlimited 5-minute tight hugs from me, anytime! 💜❤️',
    badge: 'Never Expires',
    defaultPhoto1: apiUrl('/api/private/media/surprises/surprise-03.jpg'),
    defaultPhoto2: apiUrl('/api/private/media/surprises/surprise-04.jpg'),
  },
  {
    id: 'gift-3',
    label: 'Surprise 03',
    ribbonColor: '#F6D365',
    title: 'En Manasula Irukkura Unmai 💖',
    message:
      'Sila days romba normal-a pogaalam, aana nee enkooda irukkumbodhu ovvoru chinna moment-um enakku magic maari dhaan theriyudhu. Eppovum nee en special person dhaan! ✨🥹',
    badge: 'From My Heart',
    defaultPhoto1: apiUrl('/api/private/media/surprises/surprise-05.jpg'),
    defaultPhoto2: apiUrl('/api/private/media/surprises/surprise-06.jpg'),
  },
  {
    id: 'gift-4',
    label: 'Surprise 04',
    ribbonColor: '#9BF6FF',
    title: 'Your Choice Treat Date 🍰',
    message:
      'Unakku pudicha food, unakku pudicha movie, unakku pudicha dessert—ellame un choice dhaan! Indha coupon show panna udane VIP starlight service confirm! 😋💜',
    badge: 'Redeem Anytime',
    defaultPhoto1: apiUrl('/api/private/media/surprises/surprise-07.jpg'),
    defaultPhoto2: apiUrl('/api/private/media/surprises/surprise-08.jpg'),
  },
  {
    id: 'gift-5',
    label: 'Surprise 05',
    ribbonColor: '#FF8FAB',
    title: 'Namma Future Adventure Ticket 🚗',
    message:
      'Un kaiya pidichittu nadakkura ovvoru walk-um, long drives-um enakku heaven maari! Seekiram innoru spontaneous road trip pogalam—ticket ready-a irukku! 🤝🌙',
    badge: 'Ticket for Two',
    defaultPhoto1: apiUrl('/api/private/media/surprises/surprise-09.jpg'),
    defaultPhoto2: apiUrl('/api/private/media/surprises/surprise-10.jpg'),
  },
  {
    id: 'gift-6',
    label: 'Surprise 06',
    ribbonColor: '#E9C46A',
    title: 'Forever Your Team Promise 💍',
    message:
      'Life la enna chapter vandhaalum, sandhoshamo kashtamo—naan eppovum un pakkathula un team-la iruppen. Namma little universe forever shine aagum! ❤️🌟',
    badge: 'Eternal Promise',
    defaultPhoto1: apiUrl('/api/private/media/surprises/surprise-11.jpg'),
    defaultPhoto2: apiUrl('/api/private/media/surprises/surprise-12.jpg'),
  },
];
