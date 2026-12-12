export interface TimelineEvent {
  time: string;
  title: string;
  subtitle: string;
  icon: 'rings' | 'cocktail' | 'arch' | 'dinner' | 'dance';
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  aspect: 'arch' | 'portrait';
  parallaxSpeed: number;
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
    // ISO date string for the live countdown (31 de Enero de 2027)
    iso: '2027-01-31T16:30:00-06:00',
    day: '31',
    month: 'Enero',
    year: '2027',
    weekday: 'Domingo',
    displayFull: '31 de Enero de 2027',
    timeLabel: '4:30 PM',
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
    deadline: '10 de Enero de 2027',
  },
  music: {
    // Coloca tu archivo MP3 en public/audio/nuestra-cancion.mp3 para reproducir "su canción"
    // Si aún no existe el archivo, se reproduce una melodía romántica ambiental automáticamente
    src: '/audio/nuestra-cancion.mp3',
    title: 'Nuestra Canción',
    artist: 'Alejandra & Axel',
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
      time: '4:30 pm',
      title: 'Ceremonia Religiosa',
      subtitle: 'Capilla de Piedra · Bendición de nuestra unión',
      icon: 'rings',
    },
    {
      time: '6:00 pm',
      title: 'Cóctel de Bienvenida',
      subtitle: 'Terraza de los Olivos · Música en vivo y aperitivos',
      icon: 'cocktail',
    },
    {
      time: '7:00 pm',
      title: 'Entrada de los Novios',
      subtitle: 'Jardín Central · Recibimiento y brindis de honor',
      icon: 'arch',
    },
    {
      time: '8:00 pm',
      title: 'Cena & Celebración',
      subtitle: 'Menú de tres tiempos bajo las luces del jardín',
      icon: 'dinner',
    },
    {
      time: '9:30 pm',
      title: 'Primer Baile & Fiesta',
      subtitle: 'Que comience la música y celebremos hasta el amanecer',
      icon: 'dance',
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
  // Base domain used for the shareable links helper page (/enlaces)
  siteUrl: 'https://tuboda.com',
};
