export const assets = {
  hero: '/images/aurora-hero.webp',
  suiteSignature: '/images/aurora-suite.webp',
  dining: '/images/aurora-dining.webp',
  wellness: '/images/aurora-wellness.webp',
  sailing: '/images/aurora-sailing.webp',
  nature: '/images/aurora-nature.webp',
  intro: '/images/aurora-nature.webp',
  suiteGarden: '/images/aurora-wellness.webp',
  suiteHorizon: '/images/aurora-hero.webp',
  presidential: '/images/aurora-suite.webp',
  spa: '/images/aurora-wellness.webp',
  sail: '/images/aurora-sailing.webp',
  diving: '/images/aurora-sailing.webp',
  trail: '/images/aurora-nature.webp',
  yoga: '/images/aurora-wellness.webp',
  story: [
    '/images/aurora-hero.webp',
    '/images/aurora-sailing.webp',
    '/images/aurora-dining.webp'
  ],
  gallery: [
    '/images/aurora-hero.webp',
    '/images/aurora-suite.webp',
    '/images/aurora-nature.webp',
    '/images/aurora-suite.webp',
    '/images/aurora-wellness.webp',
    '/images/aurora-dining.webp',
    '/images/aurora-dining.webp',
    '/images/aurora-sailing.webp',
    '/images/aurora-wellness.webp',
    '/images/aurora-nature.webp'
  ]
};

export const suites = [
  {
    slug: 'ocean', name: 'Suíte Oceano', image: assets.suiteSignature,
    description: 'Um enquadramento contínuo do mar, da cama à piscina privativa.', size: '86 m²', guests: '2 hóspedes',
    amenities: ['Piscina privativa', 'Mordomo dedicado', 'Café na varanda'], price: 'R$ 4.800', featured: true
  },
  {
    slug: 'garden', name: 'Villa Jardim', image: assets.suiteGarden,
    description: 'Um jardim secreto com pátio de banho, ducha aberta e absoluto silêncio.', size: '112 m²', guests: '2 hóspedes',
    amenities: ['Jardim reservado', 'Ofurô mineral', 'Bicicletas'], price: 'R$ 5.600'
  },
  {
    slug: 'horizon', name: 'Villa Horizonte', image: assets.suiteHorizon,
    description: 'Amplitude, dois ambientes e uma varanda suspensa sobre a enseada.', size: '164 m²', guests: '4 hóspedes',
    amenities: ['2 suítes', 'Piscina infinita', 'Sala panorâmica'], price: 'R$ 8.900'
  },
  {
    slug: 'presidential', name: 'Residência Presidencial', image: assets.presidential,
    description: 'Uma casa completa, serviço particular e acesso reservado à praia.', size: '310 m²', guests: '6 hóspedes',
    amenities: ['3 suítes', 'Chef particular', 'Acesso à praia'], price: 'R$ 18.500', wide: true
  }
];

export const experiences = [
  { title: 'Ritual Maré Serena', category: 'bem-estar', categoryLabel: 'Bem-estar', image: assets.spa, size: 'large', time: '120 min', description: 'Massagem botânica e banho sonoro em um pavilhão aberto para o mar.' },
  { title: 'Mesa sob as estrelas', category: 'gastronomia romantico', categoryLabel: 'Gastronomia · Romântico', image: assets.dining, size: 'tall', time: 'Sob reserva', description: 'Sete tempos, uma praia vazia e o horizonte como única testemunha.' },
  { title: 'Navegar o silêncio', category: 'aventura romantico', categoryLabel: 'Aventura · Romântico', image: assets.sail, size: 'normal', time: '4 horas', description: 'Veleiro privativo ao entardecer, com rota desenhada pelo vento.' },
  { title: 'Azul profundo', category: 'aventura', categoryLabel: 'Aventura', image: assets.diving, size: 'normal', time: '3 horas', description: 'Mergulho guiado em águas translúcidas para iniciantes e certificados.' },
  { title: 'Caminho da restinga', category: 'aventura bem-estar', categoryLabel: 'Aventura · Bem-estar', image: assets.trail, size: 'wide', time: '90 min', description: 'Trilha sensorial com biólogo residente e pausa em uma piscina natural.' },
  { title: 'Primeira luz', category: 'bem-estar', categoryLabel: 'Bem-estar', image: assets.yoga, size: 'normal', time: '60 min', description: 'Yoga ao amanhecer, quando a mata desperta e a praia ainda é só sua.' }
];

const galleryMeta = [
  ['Arquitetura', 'Horizonte construído'], ['Arquitetura', 'Geometrias da sombra'], ['Natureza', 'A mata encontra o céu'],
  ['Suítes', 'Suíte Oceano, luz da manhã'], ['Suítes', 'Texturas para desacelerar'], ['Gastronomia', 'Mesa do Horizonte'],
  ['Gastronomia', 'Aruana, cozinha aberta'], ['Experiências', 'Entre água e silêncio'], ['Experiências', 'Tarde sem relógio'],
  ['Natureza', 'A enseada particular']
];

export const gallery = assets.gallery.map((image, index) => ({
  image,
  category: galleryMeta[index][0],
  caption: galleryMeta[index][1],
  alt: `${galleryMeta[index][1]} — Aurora Maris Resort`,
  shape: ['wide', 'portrait', 'square', 'portrait', 'wide', 'square', 'portrait', 'wide', 'square', 'wide'][index]
}));

export const testimonials = [
  { quote: 'Há lugares que impressionam e lugares que transformam. O Aurora pertence ao segundo grupo. Saímos mais leves do que chegamos.', name: 'Helena & André', country: 'Brasil', stay: 'Villa Horizonte · 6 noites', rating: 5 },
  { quote: 'O serviço é tão intuitivo que parece invisível. Cada pedido foi lembrado, cada momento teve espaço. É uma elegância muito rara.', name: 'Elena Rossi', country: 'Itália', stay: 'Suíte Oceano · 4 noites', rating: 5 },
  { quote: 'We came for the ocean and left talking about the people. The warmth, detail and privacy felt completely effortless.', name: 'James Miller', country: 'Reino Unido', stay: 'Villa Jardim · 8 noites', rating: 5 },
  { quote: 'A mesa na praia, a vela ao entardecer, o café em silêncio. Não foi apenas uma viagem — foi o tempo voltando ao lugar.', name: 'Lucía Valdés', country: 'Chile', stay: 'Residência Presidencial · 5 noites', rating: 5 }
];

export const imageGenerationPrompts = {
  hero: 'Ultra-luxury tropical resort above a quiet emerald ocean, contemporary architecture, infinity pool, editorial architectural photography at dawn.',
  suite: 'Secluded ocean suite opening onto a private terrace and plunge pool, tactile tropical-modern interior editorial photography.',
  dining: 'Fine-dining table for two on a resort terrace at blue hour, subtle candlelight, ocean backdrop, premium hospitality photography.',
  wellness: 'Open-air spa and yoga pavilion facing the ocean through lush native foliage, calm editorial hospitality photography.',
  sailing: 'Elegant small sailing yacht gliding across deep-teal water near a secluded tropical coast, premium travel editorial photography.',
  nature: 'Tropical forest path opening onto an empty crescent beach with translucent water, refined nature editorial photography.'
};
