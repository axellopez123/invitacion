import { apiRequest, resolveMediaUrl, type WeddingSettingsApi } from './api';

function setText(selector: string, value?: string | null) {
  if (value === undefined || value === null) return;
  document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    el.textContent = value;
  });
}

function setHref(selector: string, value?: string | null) {
  if (!value) return;
  document.querySelectorAll<HTMLAnchorElement>(selector).forEach((el) => {
    el.href = value;
  });
}

function setSrc(selector: string, value?: string | null) {
  if (!value) return;
  document.querySelectorAll<HTMLImageElement>(selector).forEach((el) => {
    el.src = resolveMediaUrl(value);
  });
}

function getTimelineSvg(icon: string): string {
  switch (icon) {
    case 'rings':
      return `<svg viewBox="0 0 64 64" class="h-14 w-14" fill="none" stroke="#b89048" stroke-width="1.5"><circle cx="25" cy="36" r="14" /><circle cx="40" cy="36" r="14" /><path d="M25 14 L29 20 L25 22 L21 20 Z" fill="#e5ca8c" stroke="#b89048" stroke-width="1.2" /><path d="M18 11 L20 14 M32 11 L30 14 M25 8 L25 11" stroke-linecap="round" /></svg>`;
    case 'cocktail':
      return `<svg viewBox="0 0 64 64" class="h-14 w-14" fill="none" stroke="#b89048" stroke-width="1.5" stroke-linecap="round"><path d="M18 18 L28 18 L25 36 C24.5 39 21.5 39 21 36 Z" fill="#f7ebd2" /><path d="M23 39 L23 51 M18 51 L28 51" /><path d="M36 16 L46 18 L40 36 C39 39 36 38.5 36 35.5 Z" fill="#f7ebd2" /><path d="M38 39 L36 51 M31 50 L41 52" /><circle cx="32" cy="11" r="1.4" fill="#d6b26d" /><circle cx="29" cy="15" r="1" fill="#d6b26d" /></svg>`;
    case 'arch':
      return `<svg viewBox="0 0 64 64" class="h-14 w-14" fill="none" stroke="#b89048" stroke-width="1.5"><path d="M14 54 L14 28 C14 16, 22 10, 32 8 C42 10, 50 16, 50 28 L50 54" /><path d="M20 54 L20 29 C20 20, 25 15, 32 14 C39 15, 44 20, 44 29 L44 54" stroke-dasharray="2 2" /><circle cx="32" cy="8" r="3" fill="#e5ca8c" /><circle cx="15" cy="24" r="3.5" fill="#f7ebd2" /><circle cx="49" cy="24" r="3.5" fill="#f7ebd2" /></svg>`;
    case 'dinner':
      return `<svg viewBox="0 0 64 64" class="h-14 w-14" fill="none" stroke="#b89048" stroke-width="1.5" stroke-linecap="round"><path d="M12 42 C12 29, 21 22, 32 22 C43 22, 52 29, 52 42 Z" fill="#f7ebd2" /><line x1="8" y1="45" x2="56" y2="45" /><circle cx="32" cy="18" r="2.8" fill="#e5ca8c" /><path d="M24 34 C26 30, 30 28, 34 28" stroke="#d8b97c" /></svg>`;
    case 'waltz':
      return `<svg viewBox="0 0 64 64" class="h-14 w-14" fill="none" stroke="#b89048" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M25 45 L25 21 L45 16 L45 40" /><ellipse cx="21" cy="45" rx="4.5" ry="3.2" fill="#e5ca8c" /><ellipse cx="41" cy="40" rx="4.5" ry="3.2" fill="#e5ca8c" /></svg>`;
    default:
      return `<svg viewBox="0 0 64 64" class="h-14 w-14" fill="none" stroke="#b89048" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="20" stroke-dasharray="3 2.5" opacity="0.7" /><path d="M32 15 L35.2 26.8 L47 30 L35.2 33.2 L32 45 L28.8 33.2 L17 30 L28.8 26.8 Z" fill="#f7ebd2" /><circle cx="32" cy="30" r="2.2" fill="#cfa75c" stroke="none" /></svg>`;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function applyWeddingSettingsToDom(cfg: Record<string, any>) {
  if (!cfg || typeof cfg !== 'object') return;

  // 1. Couple & Parents
  if (cfg.couple) {
    const fullNames =
      cfg.couple.fullNames ||
      [cfg.couple.bride, cfg.couple.groom].filter(Boolean).join(' & ');
    setText('[data-cms="couple.bride"]', cfg.couple.bride);
    setText('[data-cms="couple.groom"]', cfg.couple.groom);

    // Format '&' consistently with the classic editorial ampersand glyph (.amp)
    const formatAmpHtml = (val: string) =>
      escapeHtml(val).replace(/\s*&amp;\s*/g, ' <span class="amp text-[0.72em]">&amp;</span> ');

    document.querySelectorAll<HTMLElement>('[data-cms="couple.fullNames"]').forEach((el) => {
      el.innerHTML = formatAmpHtml(fullNames);
    });
    if (cfg.couple.monogram) {
      document.querySelectorAll<HTMLElement>('[data-cms="couple.monogram"]').forEach((el) => {
        el.innerHTML = formatAmpHtml(String(cfg.couple.monogram));
      });
    }

    setText('[data-cms="couple.brideParents.mother"]', cfg.couple.brideParents?.mother);
    setText('[data-cms="couple.brideParents.father"]', cfg.couple.brideParents?.father);
    setText('[data-cms="couple.groomParents.mother"]', cfg.couple.groomParents?.mother);
    setText('[data-cms="couple.groomParents.father"]', cfg.couple.groomParents?.father);
  }

  // 2. Hero
  if (cfg.hero) {
    setText('[data-cms="hero.quote"]', cfg.hero.quote);
    setSrc('[data-cms="hero.image"]', cfg.hero.image);
  }

  // 3. Date & Countdown
  if (cfg.date) {
    setText('[data-cms="date.month"]', cfg.date.month);
    setText('[data-cms="date.weekday"]', cfg.date.weekday);
    setText('[data-cms="date.day"]', cfg.date.day);
    setText('[data-cms="date.timeLabel"]', cfg.date.timeLabel);
    setText('[data-cms="date.year"]', cfg.date.year);
    setText('[data-cms="date.displayFull"]', cfg.date.displayFull);

    const dateSection = document.getElementById('la-fecha');
    if (dateSection) {
      if (cfg.date.iso) dateSection.dataset.weddingIso = cfg.date.iso;
      if (cfg.couple?.fullNames) dateSection.dataset.weddingTitle = `Boda de ${cfg.couple.fullNames}`;
      if (cfg.venue?.name) {
        dateSection.dataset.weddingVenue = `${cfg.venue.name}, ${cfg.venue.address || ''}`;
      }
    }
  }

  // 4. Venue & Parking
  if (cfg.venue) {
    setText('[data-cms="venue.city"]', cfg.venue.city);
    setText('[data-cms="venue.name"]', cfg.venue.name);
    setText('[data-cms="venue.salon"]', cfg.venue.salon);
    setText('[data-cms="venue.address"]', cfg.venue.address);
    setSrc('[data-cms="venue.image"]', cfg.venue.image);

    const mapCard = document.getElementById('interactive-map-card');
    if (mapCard) {
      if (cfg.venue.embedUrl) mapCard.dataset.salonEmbed = cfg.venue.embedUrl;
      if (cfg.venue.googleMapsUrl) mapCard.dataset.salonMaps = cfg.venue.googleMapsUrl;
      if (cfg.venue.wazeUrl) mapCard.dataset.salonWaze = cfg.venue.wazeUrl;
      if (cfg.venue.parking?.embedUrl) mapCard.dataset.parkingEmbed = cfg.venue.parking.embedUrl;
      if (cfg.venue.parking?.googleMapsUrl) mapCard.dataset.parkingMaps = cfg.venue.parking.googleMapsUrl;
      if (cfg.venue.parking?.wazeUrl) mapCard.dataset.parkingWaze = cfg.venue.parking.wazeUrl;

      const iframe = document.getElementById('venue-map-iframe') as HTMLIFrameElement | null;
      const tabSalon = document.getElementById('map-tab-salon');
      if (iframe && tabSalon?.getAttribute('aria-pressed') === 'true' && cfg.venue.embedUrl) {
        if (iframe.src !== cfg.venue.embedUrl) iframe.src = cfg.venue.embedUrl;
      }
      if (tabSalon?.getAttribute('aria-pressed') === 'true') {
        setHref('#map-google-btn', cfg.venue.googleMapsUrl);
        setHref('#map-waze-btn', cfg.venue.wazeUrl);
      }
    }

    if (cfg.venue.parking) {
      setText('[data-cms="parking.title"]', cfg.venue.parking.title);
      setText('[data-cms="parking.address"]', cfg.venue.parking.address);
      setText('[data-cms="parking.reference"]', cfg.venue.parking.reference);
      setText('[data-cms="parking.security"]', cfg.venue.parking.security);
      setText('[data-cms="parking.schedule"]', cfg.venue.parking.schedule);
      setHref('[data-cms="parking.googleMapsUrl"]', cfg.venue.parking.googleMapsUrl);
      setHref('[data-cms="parking.wazeUrl"]', cfg.venue.parking.wazeUrl);
    }
  }

  // 5. RSVP, Privacy & Adults Only
  if (cfg.rsvp) {
    setText('[data-cms="rsvp.deadline"]', cfg.rsvp.deadline);
    setText('[data-cms="rsvp.closedMessage"]', cfg.rsvp.closedMessage);

    const finderEl = document.getElementById('buscar-familia');
    if (finderEl && cfg.rsvp.showPublicDirectory === false) {
      finderEl.classList.add('hidden');
    }

    if (cfg.rsvp.allowOnlineRsvp === false) {
      document.getElementById('rsvp-closed-banner')?.classList.remove('hidden');
      const submitBtn = document.getElementById('rsvp-submit-btn') as HTMLButtonElement | null;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
      }
      const seatsSel = document.getElementById('rsvp-seats') as HTMLSelectElement | null;
      if (seatsSel) seatsSel.disabled = true;
      const noteEl = document.getElementById('rsvp-note') as HTMLInputElement | null;
      if (noteEl) noteEl.disabled = true;
    }

    const passEl = document.getElementById('pase-familiar');
    if (passEl) {
      if (cfg.rsvp.whatsappNumber) passEl.dataset.whatsapp = cfg.rsvp.whatsappNumber;
      if (cfg.rsvp.whatsappConfirmMessage) {
        passEl.dataset.whatsappConfirmTpl = cfg.rsvp.whatsappConfirmMessage;
      }
      if (cfg.rsvp.whatsappDeclineMessage) {
        passEl.dataset.whatsappDeclineTpl = cfg.rsvp.whatsappDeclineMessage;
      }
      if (cfg.couple?.fullNames) {
        passEl.dataset.coupleNames = cfg.couple.fullNames;
      }
    }
    const playlistEl = document.getElementById('playlist');
    if (playlistEl) {
      if (cfg.rsvp.whatsappNumber) playlistEl.dataset.whatsapp = cfg.rsvp.whatsappNumber;
      if (cfg.rsvp.whatsappSongMessage) {
        playlistEl.dataset.whatsappSongTpl = cfg.rsvp.whatsappSongMessage;
      }
      if (cfg.couple?.fullNames) {
        playlistEl.dataset.coupleNames = cfg.couple.fullNames;
      }
    }
  }

  if (cfg.adultsOnly) {
    const enabled = cfg.adultsOnly.enabled !== false;
    const card = document.getElementById('no-ninos');
    if (card) card.classList.toggle('hidden', !enabled);
    document.querySelectorAll<HTMLElement>('[data-cms-block="adultsOnly.shortNote"]').forEach((el) => {
      el.classList.toggle('hidden', !enabled);
    });
    setText('[data-cms="adultsOnly.badge"]', cfg.adultsOnly.badge);
    setText('[data-cms="adultsOnly.title"]', cfg.adultsOnly.title);
    setText('[data-cms="adultsOnly.message"]', cfg.adultsOnly.message);
    setText('[data-cms="adultsOnly.shortNote"]', cfg.adultsOnly.shortNote);
  }

  // 5b. Invitation Card Texts & Section Visibility Toggles
  if (cfg.invitationCard) {
    setText('[data-cms="invitationCard.blessingText"]', cfg.invitationCard.blessingText);
    setText('[data-cms="invitationCard.greetingTitle"]', cfg.invitationCard.greetingTitle);
    setText('[data-cms="invitationCard.footerMessage"]', cfg.invitationCard.footerMessage);
    const passEl = document.getElementById('pase-familiar');
    const hasPersonalGuest = Boolean(passEl?.dataset.guestSlug);
    if (!hasPersonalGuest && cfg.invitationCard.defaultMessage) {
      setText('#personal-message-text', cfg.invitationCard.defaultMessage);
    }
  }

  if (cfg.sections) {
    document.getElementById('la-fecha')?.classList.toggle('hidden', cfg.sections.showCountdown === false);
    document.getElementById('horario')?.classList.toggle('hidden', cfg.sections.showTimeline === false);
    document.getElementById('fotos')?.classList.toggle('hidden', cfg.sections.showGallery === false);
    document.getElementById('ubicacion')?.classList.toggle('hidden', cfg.sections.showLocation === false);
    document.getElementById('mesa-de-regalos')?.classList.toggle('hidden', cfg.sections.showGifts === false);
    document.getElementById('vestimenta')?.classList.toggle('hidden', cfg.sections.showDressCode === false);
    document.getElementById('music-player-dock')?.classList.toggle('hidden', cfg.sections.showMusicPlayer === false);
  }

  // 5c. Live Photo Gallery
  if (Array.isArray(cfg.gallery) && cfg.gallery.length > 0) {
    const galleryGrid = document.getElementById('gallery-grid');
    if (galleryGrid) {
      galleryGrid.innerHTML = cfg.gallery
        .map((photo: any, index: number) => {
          const isArch = photo.aspect === 'arch';
          const src = escapeHtml(resolveMediaUrl(String(photo.src || '')));
          const caption = escapeHtml(String(photo.caption || ''));
          const alt = escapeHtml(String(photo.alt || photo.caption || 'Fotografía de boda'));
          const outerShape = isArch ? 'arch-photo' : 'rounded-[28px]';
          const matShape = isArch ? 'arch-photo' : 'rounded-[26px]';
          const innerShape = isArch ? 'arch-photo' : 'rounded-[21px]';
          const hairlineShape = isArch ? 'arch-photo' : 'rounded-[16px]';
          return `
            <figure class="group relative ${index % 2 === 1 ? 'mt-9' : 'mt-0'}">
              <button
                type="button"
                class="gallery-trigger editorial-photo-card gallery-gold-frame relative block w-full hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a05b] cursor-pointer ${outerShape}"
                data-gallery-index="${index}"
                data-gallery-src="${src}"
                data-gallery-caption="${caption}"
                data-gallery-alt="${alt}"
                aria-label="Ver fotografía: ${caption}"
              >
                <span class="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-[#d9b468] bg-gradient-to-b from-[#fffaf0] to-[#f2e2be] text-[8.5px] text-[#9e742b] shadow-[0_2px_6px_rgba(98,70,26,0.28)]" aria-hidden="true">✦</span>
                <div class="gallery-gold-mat w-full ${matShape}">
                  <div class="gallery-gold-inner couture-sheen aspect-[3/4] w-full ${innerShape}">
                    <img src="${src}" alt="${alt}" loading="lazy" decoding="async" class="editorial-photo-img h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                    <span class="pointer-events-none absolute inset-1.5 border border-[#f5dfa9]/45 ${hairlineShape}" aria-hidden="true"></span>
                    <div class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2a1f15]/55 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-end justify-center pb-2.5">
                      <span class="font-sans text-[9px] uppercase tracking-[0.22em] text-[#fffaf0]">Ampliar ✦</span>
                    </div>
                  </div>
                </div>
              </button>
              <figcaption class="mt-2.5 px-1 text-center font-serif italic text-[16.5px] text-[#7a644e] leading-snug">${caption}</figcaption>
            </figure>
          `;
        })
        .join('');
    }
  }

  // 6. Timeline
  if (Array.isArray(cfg.timeline) && cfg.timeline.length > 0) {
    const listEl = document.getElementById('timeline-items-list');
    if (listEl) {
      listEl.innerHTML = cfg.timeline
        .map((ev: any, idx: number) => {
          const isEven = idx % 2 === 0;
          return `
            <div class="timeline-item relative grid grid-cols-2 items-center gap-6" data-side="${isEven ? 'even' : 'odd'}">
              <span class="timeline-node pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#d6b77d] bg-[#fbf8f3] shadow-xs" aria-hidden="true">
                <span class="h-2 w-2 rotate-45 bg-[#c6a05b]"></span>
              </span>
              <div class="flex justify-center ${isEven ? 'order-1 pr-3' : 'order-2 pl-3'}">
                <div class="flex h-24 w-24 items-center justify-center rounded-full border border-[#e4cfa7]/65 bg-gradient-to-b from-[#fffdf9] to-[#f7efe0] p-4 shadow-[0_12px_26px_-18px_rgba(146,112,56,0.45)]">
                  ${getTimelineSvg(ev.icon || 'welcome')}
                </div>
              </div>
              <div class="flex flex-col ${isEven ? 'order-2 pl-3 text-left' : 'order-1 pr-3 text-right'}">
                <span class="font-serif italic text-[25px] font-medium text-gold-foil leading-none">${escapeHtml(String(ev.time || ''))}</span>
                <h3 class="mt-1.5 font-serif text-[22px] font-semibold text-[#47372a] leading-snug">${escapeHtml(String(ev.title || ''))}</h3>
                <p class="mt-1 font-serif text-[16.5px] text-[#7a6550] leading-snug">${escapeHtml(String(ev.subtitle || ''))}</p>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  // 7. Playlist & Canciones en la pista
  if (cfg.playlist) {
    const playlistSection = document.getElementById('playlist');
    if (playlistSection) {
      playlistSection.classList.toggle('hidden', cfg.playlist.enabled === false);
      if (Array.isArray(cfg.playlist.starterSongs)) {
        playlistSection.dataset.starters = JSON.stringify(cfg.playlist.starterSongs);
      }
    }
    setText('[data-cms="playlist.badge"]', cfg.playlist.badge);
    setText('[data-cms="playlist.title"]', cfg.playlist.title);
    setText('[data-cms="playlist.subtitle"]', cfg.playlist.subtitle);
    setText('[data-cms="playlist.queueTitle"]', cfg.playlist.queueTitle);

    const suggestControls = document.getElementById('playlist-suggest-controls');
    if (suggestControls) {
      suggestControls.classList.toggle('hidden', cfg.playlist.allowSuggestions === false);
    }

    const spotifyBtn = document.getElementById('playlist-spotify-btn');
    if (spotifyBtn) {
      spotifyBtn.classList.toggle('hidden', cfg.playlist.showSpotifyButton === false);
    }
    if (cfg.playlist.spotifyPlaylistUrl) {
      setHref('[data-cms="playlist.spotifyPlaylistUrl"]', cfg.playlist.spotifyPlaylistUrl);
    }
  }

  // 8. Gifts
  if (cfg.gifts) {
    setText('[data-cms="gifts.intro"]', cfg.gifts.intro);
    const storesWrap = document.getElementById('gifts-stores-list');
    if (storesWrap && Array.isArray(cfg.gifts.stores)) {
      storesWrap.innerHTML = cfg.gifts.stores
        .map((store: any) => {
          const eventBadge = store.eventNumber
            ? `<div class="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#dec38e] bg-[#fbf5e8] px-4 py-1.5">
                <span class="font-sans text-[10.5px] uppercase tracking-[0.18em] text-[#8d6b34]">Evento #${escapeHtml(String(store.eventNumber))}</span>
                <button type="button" class="copy-gift-btn cursor-pointer rounded-full bg-[#e8d2a4] px-2.5 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#6a4c1d] hover:bg-[#dfc286] transition" data-copy="${escapeHtml(String(store.eventNumber))}">Copiar</button>
              </div>`
            : '';
          return `
            <div class="relative rounded-[22px] border border-[#d8bc86]/80 bg-gradient-to-b from-[#fffdf9] to-[#f7efe2] p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(128,96,46,0.28)]">
              <div class="pointer-events-none absolute inset-2 rounded-[16px] border border-[#e4cfa6]/55"></div>
              <div class="relative z-10 flex flex-col items-center">
                <h3 class="font-serif text-[28px] font-medium text-[#47372a] leading-tight">${escapeHtml(String(store.name || ''))}</h3>
                <p class="mt-1 font-serif text-[17px] text-[#7c6651] leading-snug">${escapeHtml(String(store.description || ''))}</p>
                ${eventBadge}
                <a href="${escapeHtml(String(store.url || '#'))}" target="_blank" rel="noopener noreferrer" class="btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 px-5 font-sans text-[11px] font-medium uppercase tracking-[0.18em]">${escapeHtml(String(store.buttonLabel || 'Ver Mesa'))} ↗</a>
              </div>
            </div>
          `;
        })
        .join('');
    }

    if (cfg.gifts.envelopeShower) {
      const envCard = document.getElementById('gifts-envelope-card');
      if (envCard) {
        envCard.classList.toggle('hidden', cfg.gifts.envelopeShower.enabled === false);
      }
      setText('[data-cms="gifts.envelope.title"]', cfg.gifts.envelopeShower.title);
      setText('[data-cms="gifts.envelope.description"]', cfg.gifts.envelopeShower.description);
      setText('[data-cms="gifts.envelope.bank"]', `Banco ${cfg.gifts.envelopeShower.bank || ''}`);
      setText('[data-cms="gifts.envelope.holder"]', cfg.gifts.envelopeShower.holder);
      setText('[data-cms="gifts.envelope.clabe"]', cfg.gifts.envelopeShower.clabe);
      const clabeBtn = document.getElementById('gifts-copy-clabe-btn');
      if (clabeBtn && cfg.gifts.envelopeShower.clabe) {
        clabeBtn.dataset.copy = String(cfg.gifts.envelopeShower.clabe).replace(/\s+/g, '');
      }
    }
  }

  // 9. Dress Code
  if (cfg.dressCode) {
    setText('[data-cms="dressCode.style"]', cfg.dressCode.style);
    setText('[data-cms="dressCode.description"]', cfg.dressCode.description);
    setText('[data-cms="dressCode.note"]', cfg.dressCode.note);
  }

  // 10. Music Player
  if (cfg.music) {
    setText('[data-cms="music.title"]', cfg.music.title);
    const dock = document.getElementById('music-player-dock');
    if (dock) {
      if (cfg.music.src) dock.dataset.audioSrc = resolveMediaUrl(cfg.music.src);
      if (cfg.music.title) dock.dataset.audioTitle = cfg.music.title;
      if (cfg.music.artist) dock.dataset.audioArtist = cfg.music.artist;
    }
  }

  (window as unknown as { __WEDDING_SETTINGS__?: Record<string, any> }).__WEDDING_SETTINGS__ = cfg;
  window.dispatchEvent(new CustomEvent('wedding:settings-loaded', { detail: cfg }));
}

export async function hydrateWeddingSettings(): Promise<Record<string, any> | null> {
  try {
    const res = await apiRequest<WeddingSettingsApi>('/settings');
    if (res?.config) {
      applyWeddingSettingsToDom(res.config);
      return res.config;
    }
  } catch {
    // Graceful fallback to static defaults built into the page
  }
  return null;
}
