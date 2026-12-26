import { weddingConfig } from '../data/wedding';

export interface WhatsappTemplateConfig {
  whatsappInviteMessage?: string;
  whatsappConfirmMessage?: string;
  whatsappDeclineMessage?: string;
  whatsappSongMessage?: string;
  deadline?: string;
}

export function renderWhatsappTemplate(
  template: string,
  variables: Record<string, string | number>
): string {
  return template.replace(/\{([a-z_]+)\}/gi, (_match, key: string) => {
    const val = variables[key.toLowerCase()];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function buildInviteWhatsappMessage(params: {
  familyName: string;
  tickets: number;
  url: string;
  coupleNames?: string;
  deadline?: string;
  template?: string;
}): string {
  const tpl = params.template?.trim() || weddingConfig.rsvp.whatsappInviteMessage;
  const ticketsLabel =
    params.tickets === 1 ? '1 boleto de entrada' : `${params.tickets} boletos de entrada`;

  return renderWhatsappTemplate(tpl, {
    familia: params.familyName,
    novios: params.coupleNames || weddingConfig.couple.fullNames,
    boletos: params.tickets,
    boletos_texto: ticketsLabel,
    fecha_limite: params.deadline || weddingConfig.rsvp.deadline,
    url: params.url,
  });
}

export function buildRsvpWhatsappMessage(params: {
  attending: boolean;
  familyName: string;
  tickets: number;
  note?: string;
  coupleNames?: string;
  confirmTemplate?: string;
  declineTemplate?: string;
}): string {
  const tpl = params.attending
    ? params.confirmTemplate?.trim() || weddingConfig.rsvp.whatsappConfirmMessage
    : params.declineTemplate?.trim() || weddingConfig.rsvp.whatsappDeclineMessage;

  const peopleLabel =
    params.tickets === 1 ? '1 persona' : `${params.tickets} personas`;
  const cleanNote = params.note?.trim() ? ` Mensaje: "${params.note.trim()}"` : '';

  return renderWhatsappTemplate(tpl, {
    novios: params.coupleNames || weddingConfig.couple.fullNames,
    familia: params.familyName,
    personas: peopleLabel,
    boletos: params.tickets,
    nota: cleanNote,
  });
}

export function buildSongWhatsappMessage(params: {
  suggestedBy: string;
  title: string;
  artist?: string;
  coupleNames?: string;
  template?: string;
}): string {
  const tpl = params.template?.trim() || weddingConfig.rsvp.whatsappSongMessage;
  const cleanArtist = params.artist?.trim() ? ` — ${params.artist.trim()}` : '';

  return renderWhatsappTemplate(tpl, {
    novios: params.coupleNames || weddingConfig.couple.fullNames,
    invitado: params.suggestedBy,
    cancion: params.title,
    artista: cleanArtist,
  });
}
