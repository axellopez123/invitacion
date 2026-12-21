export interface TimelineEvent {
  time: string;
  title: string;
  subtitle: string;
  icon: 'welcome' | 'rings' | 'arch' | 'dinner' | 'waltz' | 'cocktail';
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  aspect: 'arch' | 'portrait';
  parallaxSpeed: number;
}

export interface GiftStore {
  name: string;
  eventNumber?: string;
  description: string;
  url: string;
  buttonLabel: string;
}

export const weddingConfig = {
  couple: {
    bride: 'Alejandra',
    groom: 'Axel',
    monogram: 'A&A',
    fullNames: 'Alejandra & Axel',
    brideParents: {
      mother: 'Sra. Jova Segundo',
      father: 'Sr. Jorge Luis Hernández',
    },
    groomParents: {
      mother: 'Sra. Silvia Martínez',
      father: 'Sr. Ballardo López',
    },
  },
  date: {
    // ISO date string for the live countdown (31 de Enero de 2027 · 5:30 PM)
    iso: '2027-01-31T17:30:00-06:00',
    day: '31',
    month: 'Enero',
    year: '2027',
    weekday: 'Domingo',
    displayFull: '31 de Enero de 2027',
    timeLabel: '5:30 PM',
  },
  venue: {
    name: 'Terraza Jardín Veranda',
    salon: 'Salón de Eventos',
    city: 'Tonalá, Jalisco',
    address: 'Centauro del Norte #12, Col. Francisco Villa, C.P. 45402, Tonalá, Jal.',
    lat: 20.6196358,
    lng: -103.2558975,
    googleMapsUrl: 'https://maps.app.goo.gl/hTJaPBGc8MGitiyn7',
    wazeUrl: 'https://waze.com/ul?ll=20.6196358,-103.2558975&navigate=yes',
    embedUrl:
      'https://maps.google.com/maps?q=20.6196358,-103.2558975+(Terraza+Jard%C3%ADn+Veranda+Sal%C3%B3n+de+Eventos)&z=17&output=embed',
    image: '/images/venue-hacienda.jpg',
    parking: {
      title: 'Estacionamiento con Convenio',
      address: 'Avenida Tonalá #138',
      reference: 'Edificio PRI Tonalá, a la vuelta de la terraza',
      security: 'Completamente cerrado, con vigilante privado.',
      schedule: 'Abre 30 min antes y cierra 30 min después del evento.',
      lat: 20.6186442,
      lng: -103.2551848,
      googleMapsUrl: 'https://maps.app.goo.gl/GaamB7cobg1HCZMj9',
      wazeUrl: 'https://waze.com/ul?ll=20.6186442,-103.2551848&navigate=yes',
      embedUrl:
        'https://maps.google.com/maps?q=20.6186442,-103.2551848+(Estacionamiento+PRI+Tonal%C3%A1)&z=17&output=embed',
    },
  },
  rsvp: {
    // Replace with your real WhatsApp number (country code + number, no + or spaces)
    whatsappNumber: '5215512345678',
    deadline: '3 de Enero de 2027',
    deadlineIso: '2027-01-03T23:59:59-06:00',
  },
  music: {
    // Sube tu MP3 completo desde /admin o colócalo en public/audio/a-sky-full-of-stars.mp3.
    // Mientras tanto, reproduce automáticamente "A Sky Full of Stars" compatible con Safari y todos los navegadores.
    src: '/audio/a-sky-full-of-stars.mp3',
    title: 'A Sky Full of Stars',
    artist: 'Coldplay',
  },
  playlist: {
    // Reemplaza por el enlace de tu playlist colaborativa en Spotify
    spotifyPlaylistUrl: 'https://open.spotify.com/',
    starterSongs: [
      {
        title: 'Perfect',
        artist: 'Ed Sheeran',
        suggestedBy: 'Alejandra & Axel',
      },
      {
        title: 'Nunca Es Suficiente',
        artist: 'Los Ángeles Azules ft. Natalia Lafourcade',
        suggestedBy: 'Para abrir la pista',
      },
    ],
  },
  hero: {
    quote: 'Después de un hermoso camino juntos, hemos decidido unir nuestras vidas.',
    image: '/images/hero-couple.jpg',
  },
  timeline: [
    {
      time: '5:30 PM',
      title: 'Bienvenida',
      subtitle: 'Recepción de invitados en Terraza Jardín Veranda',
      icon: 'welcome',
    },
    {
      time: '6:00 PM',
      title: 'Inicia Ceremonia al Civil',
      subtitle: 'El momento más esperado: unimos nuestras vidas',
      icon: 'rings',
    },
    {
      time: '7:00 PM',
      title: 'Entrada de los Novios',
      subtitle: 'Recibimiento oficial de Alejandra & Axel',
      icon: 'arch',
    },
    {
      time: '7:15 PM',
      title: 'Banquete',
      subtitle: 'Cena especial para compartir en familia',
      icon: 'dinner',
    },
    {
      time: '8:15 PM',
      title: 'Vals Novios',
      subtitle: 'Nuestro primer baile como esposos',
      icon: 'waltz',
    },
    {
      time: '8:40 PM',
      title: 'Brindis y fiesta',
      subtitle: '¡Levantemos las copas y celebremos toda la noche!',
      icon: 'cocktail',
    },
  ] as TimelineEvent[],
  gallery: [
    {
      src: '/images/gallery-1.jpg',
      alt: 'Alejandra y Axel besándose frente al Ángel de la Independencia',
      caption: 'Un beso que detuvo el tiempo',
      aspect: 'arch',
      parallaxSpeed: -22,
    },
    {
      src: '/images/gallery-2.jpg',
      alt: 'Manos entrelazadas de Alejandra y Axel con el anillo de compromiso',
      caption: 'El instante en que dijimos sí',
      aspect: 'portrait',
      parallaxSpeed: 28,
    },
    {
      src: '/images/gallery-3.jpg',
      alt: 'Alejandra y Axel sonriendo juntos bajo las luces de la ciudad',
      caption: 'Noches inolvidables siempre de tu mano',
      aspect: 'portrait',
      parallaxSpeed: -18,
    },
    {
      src: '/images/gallery-4.jpg',
      alt: 'Alejandra y Axel mirándose con una sonrisa frente al Ángel',
      caption: 'Miradas que prometen un para siempre',
      aspect: 'arch',
      parallaxSpeed: 24,
    },
  ] as GalleryPhoto[],
  gifts: {
    intro:
      'Su presencia es nuestro mejor regalo, pero si desean acompañarnos con un detalle para nuestro nuevo hogar, les compartimos algunas opciones con mucho cariño.',
    stores: [
      {
        name: 'Liverpool',
        eventNumber: '60100664',
        description: 'Mesa de regalos en tienda física o en línea.',
        url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/60100664',
        buttonLabel: 'Ver Mesa en Liverpool',
      },
      {
        name: 'Amazon',
        description: 'Lista de deseos con envío directo a nuestro hogar.',
        url: 'https://www.amazon.com.mx/wedding/guest-view/1L7SC7GKYUUEG',
        buttonLabel: 'Ver Lista en Amazon',
      },
    ] as GiftStore[],
    envelopeShower: {
      enabled: true,
      title: 'Lluvia de Sobres & Transferencia',
      description:
        'Contaremos con un buzón de sobres en la recepción, o si lo prefieren, pueden realizar transferencia:',
      bank: 'BBVA',
      holder: 'Alejandra Hernández / Axel López',
      clabe: '0123 2001 5848 9762 53',
    },
  },
  dressCode: {
    style: 'Etiqueta Formal / Jardín Elegante',
    description:
      'Nos encantará verlos lucir tonos suaves, cálidos y atemporales en armonía con el atardecer.',
    note: 'Con mucho cariño, te pedimos reservar el color blanco y marfil puro exclusivamente para la novia.',
    swatches: [
      { name: 'Champagne', hex: '#E5D3B3' },
      { name: 'Arena', hex: '#D6C2A8' },
      { name: 'Salvia', hex: '#B9C4B1' },
      { name: 'Rosa Polvo', hex: '#E4C7C3' },
      { name: 'Lavanda Suave', hex: '#CFC7D8' },
      { name: 'Dorado Viejo', hex: '#C6A66B' },
    ],
  },
  adultsOnly: {
    enabled: true,
    badge: 'Aviso Importante',
    title: 'Evento Exclusivo para Adultos',
    message:
      'Aunque adoramos a sus pequeños, hemos decidido celebrar esta velada únicamente con adultos para que todos puedan disfrutar al máximo. Agradecemos de todo corazón su comprensión.',
    shortNote: 'Evento exclusivo para adultos',
  },
  // Base domain used for the shareable links helper page (/enlaces)
  siteUrl: 'https://aleyaxel.life',
};
