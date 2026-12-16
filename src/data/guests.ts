export interface GuestFamily {
  /** Enlace único -> /invitado/[slug] (ej. "familia-perez") */
  slug: string;
  /** Nombre de la familia o invitado mostrado en el sobre y pase */
  familyName: string;
  /** Cantidad total de boletos de entrada asignados */
  tickets: number;
  /** Integrantes incluidos en los boletos */
  members: string[];
  /** Mensaje cálido personalizado opcional */
  personalMessage?: string;
}

/**
 * Lista de familias invitadas.
 * Cada entrada genera automáticamente un enlace único en:
 * /invitado/<slug>  (por ejemplo: /invitado/familia-perez)
 */
export const guestFamilies: GuestFamily[] = [
  {
    slug: 'familia-perez',
    familyName: 'Familia Pérez',
    tickets: 4,
    members: [
      'Sr. Carlos Pérez',
      'Sra. María Elena de Pérez',
      'Sofía Pérez',
      'Diego Pérez',
    ],
    personalMessage:
      'Gracias por acompañarnos en cada capítulo de nuestra vida. Será un honor compartir esta noche tan especial con ustedes.',
  },
  {
    slug: 'familia-garcia',
    familyName: 'Familia García',
    tickets: 3,
    members: ['Sr. Miguel García', 'Sra. Carmen López', 'Valeria García'],
    personalMessage:
      'Su cariño ha sido parte fundamental de nuestra historia. ¡Los esperamos para brindar juntos!',
  },
  {
    slug: 'familia-lopez',
    familyName: 'Familia López',
    tickets: 5,
    members: [
      'Sr. Eduardo López',
      'Sra. Gabriela Morales',
      'Mateo López',
      'Camila López',
      'Lucía López',
    ],
    personalMessage:
      'Nada nos hace más felices que celebrar nuestro amor rodeados de personas tan queridas como ustedes.',
  },
  {
    slug: 'familia-hernandez',
    familyName: 'Familia Hernández',
    tickets: 2,
    members: ['Sr. Javier Hernández', 'Sra. Andrea Silva'],
    personalMessage:
      'Queremos que sean testigos de nuestro gran sí y bailar juntos hasta el amanecer.',
  },
  {
    slug: 'familia-martinez',
    familyName: 'Familia Martínez',
    tickets: 4,
    members: [
      'Sr. Alejandro Martínez',
      'Sra. Rosa María Vega',
      'Sebastián Martínez',
      'Mariana Martínez',
    ],
    personalMessage:
      'Su presencia iluminará aún más el día más importante de nuestras vidas.',
  },
  {
    slug: 'familia-rodriguez',
    familyName: 'Familia Rodríguez',
    tickets: 3,
    members: [
      'Sr. Daniel Rodríguez',
      'Sra. Paola Castro',
      'Emiliano Rodríguez',
    ],
    personalMessage:
      'Hemos preparado cada detalle pensando en compartir momentos inolvidables con ustedes.',
  },
  {
    slug: 'familia-ramirez',
    familyName: 'Familia Ramírez',
    tickets: 2,
    members: ['Luis Ramírez', 'Fernanda Torres'],
    personalMessage:
      '¡Prepárense para celebrar, brindar y crear recuerdos eternos con nosotros!',
  },
  {
    slug: 'familia-sanchez',
    familyName: 'Familia Sánchez',
    tickets: 4,
    members: [
      'Sr. Arturo Sánchez',
      'Sra. Claudia Mendoza',
      'Regina Sánchez',
      'Santiago Sánchez',
    ],
    personalMessage:
      'Con todo nuestro amor, hemos reservado sus boletos especiales para celebrar junto a ustedes.',
  },
];

export function getGuestBySlug(slug: string): GuestFamily | undefined {
  return guestFamilies.find((g) => g.slug === slug);
}

export function getAllGuests(): GuestFamily[] {
  return guestFamilies;
}
