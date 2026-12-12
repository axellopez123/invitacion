export interface GuestFamily {
  /** Unique URL slug -> /invitado/[slug] (e.g. "familia-perez") */
  slug: string;
  /** Display name shown on the envelope and personalized pass */
  familyName: string;
  /** Assigned reception table number */
  tableNumber: string;
  /** Optional romantic table name */
  tableName: string;
  /** Reception zone */
  zone: string;
  /** Total seats reserved for this family */
  seats: number;
  /** Individual invited members */
  members: string[];
  /** Custom warm message for this family */
  personalMessage?: string;
}

/**
 * Lista de familias invitadas.
 * Cada entrada genera automáticamente una página única estática en:
 * /invitado/<slug>  (por ejemplo: /invitado/familia-perez)
 */
export const guestFamilies: GuestFamily[] = [
  {
    slug: 'familia-perez',
    familyName: 'Familia Pérez',
    tableNumber: 'Mesa 04',
    tableName: 'Jardín de Olivos',
    zone: 'Terraza Principal',
    seats: 4,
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
    tableNumber: 'Mesa 02',
    tableName: 'Fuente de los Arcos',
    zone: 'Jardín Central',
    seats: 3,
    members: ['Sr. Miguel García', 'Sra. Carmen López', 'Valeria García'],
    personalMessage:
      'Su cariño ha sido parte fundamental de nuestra historia. ¡Los esperamos para brindar juntos!',
  },
  {
    slug: 'familia-lopez',
    familyName: 'Familia López',
    tableNumber: 'Mesa 07',
    tableName: 'Paseo de las Rosas',
    zone: 'Jardín Central',
    seats: 5,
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
    tableNumber: 'Mesa 05',
    tableName: 'Claustro Dorado',
    zone: 'Terraza Principal',
    seats: 2,
    members: ['Sr. Javier Hernández', 'Sra. Andrea Silva'],
    personalMessage:
      'Queremos que sean testigos de nuestro gran sí y bailar juntos hasta el amanecer.',
  },
  {
    slug: 'familia-martinez',
    familyName: 'Familia Martínez',
    tableNumber: 'Mesa 01',
    tableName: 'Mesa de Honor',
    zone: 'Jardín Central',
    seats: 4,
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
    tableNumber: 'Mesa 06',
    tableName: 'Mirador del Atardecer',
    zone: 'Terraza Principal',
    seats: 3,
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
    tableNumber: 'Mesa 08',
    tableName: 'Pérgola de Jazmines',
    zone: 'Jardín Norte',
    seats: 2,
    members: ['Luis Ramírez', 'Fernanda Torres'],
    personalMessage:
      '¡Prepárense para celebrar, brindar y crear recuerdos eternos con nosotros!',
  },
  {
    slug: 'familia-sanchez',
    familyName: 'Familia Sánchez',
    tableNumber: 'Mesa 03',
    tableName: 'Atrio de Velas',
    zone: 'Jardín Central',
    seats: 4,
    members: [
      'Sr. Arturo Sánchez',
      'Sra. Claudia Mendoza',
      'Regina Sánchez',
      'Santiago Sánchez',
    ],
    personalMessage:
      'Con todo nuestro amor, hemos reservado estos lugares especiales para celebrar junto a ustedes.',
  },
];

export function getGuestBySlug(slug: string): GuestFamily | undefined {
  return guestFamilies.find((g) => g.slug === slug);
}

export function getAllGuests(): GuestFamily[] {
  return guestFamilies;
}
