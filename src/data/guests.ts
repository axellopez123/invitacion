export interface GuestFamily {
  /** Enlace único -> /invitacion?familia=[slug] o /invitado/[slug] */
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
 * Las familias reales se administran dinámicamente desde /admin
 * y se consumen en vivo desde la API (https://api.aleyaxel.life/api/v1/invitations).
 */
export const guestFamilies: GuestFamily[] = [];

export function getGuestBySlug(slug: string): GuestFamily | undefined {
  return guestFamilies.find((g) => g.slug === slug);
}

export function getAllGuests(): GuestFamily[] {
  return guestFamilies;
}
