export interface HeritageChapter {
  number: string;
  kickerEn: string;
  titleEn: string;
  bodyEn: string;
  takeawayEn: string;
}

export const RABARI_HERITAGE_CHAPTERS: HeritageChapter[] = [
  {
    number: '01',
    kickerEn: 'Coexistence Ethos',
    titleEn: 'A Century of Peace Between Herders and Leopards',
    bodyEn:
      'Unlike fenced national parks, Jawai’s granite hills around Bera, Perwa, and Sena have no buffer walls. The semi-nomadic Rabari (Raika) pastoral community grazes sheep, goats, and cattle right beneath the boulder caves where wild Indian leopards raise their cubs. Even when occasional livestock losses happen, the community views leopards as sacred guardians linked to Lord Shiva and Mataji—resulting in one of the world’s highest coexistence records with virtually zero retaliatory conflict.',
    takeawayEn: 'Jawai is not a fenced zoo—it is a living community conservation landscape.',
  },
  {
    number: '02',
    kickerEn: 'Attire & Identity',
    titleEn: 'Crimson Pagris, White Cotton & Pastoral Craft',
    bodyEn:
      'Across the Godwar belt of Pali district, Rabari elders are immediately recognized by their voluminous hand-tied crimson turbans (pagri), pleated white cotton tunics (kediyu), silver earrings, and carved wooden herding staffs. Women wear richly dyed odhnis and heirloom silver ornaments, keeping alive centuries-old Marwar textiles and pastoral oral songs.',
    takeawayEn: 'The crimson pagri offers heat protection and proud lineage identity across Pali.',
  },
  {
    number: '03',
    kickerEn: 'Sacred Granite Hills',
    titleEn: 'Shared Pathways to Hilltop Shrines',
    bodyEn:
      'Hilltop temples such as Devgiri Mata and centuries-old village shrines perch atop the same granite domes where leopards bask at dawn. Temple priests and villagers climb the stone steps barefoot to light evening lamps while leopards quietly watch from nearby ledges—an extraordinary daily ritual of mutual respect.',
    takeawayEn: 'Keep temple hill areas quiet, litter-free, and respectful during evening aarti.',
  },
  {
    number: '04',
    kickerEn: 'Responsible Visits',
    titleEn: 'Respectful Village & Photography Etiquette',
    bodyEn:
      'When passing through Bera, Perwa, Bisalpur, or Sena, slow down your vehicle around livestock herds and dust-sensitive lanes. Always greet locals warmly before lifting a camera, ask clear permission before photographing any villager or child, avoid handing out candy or cash to children, and choose locally run guides and tea stalls so tourism directly benefits village families.',
    takeawayEn: 'A simple "Khamma Ghani" opens warmer conversations than any camera lens.',
  },
];

export type PhraseCategory = 'all' | 'greetings' | 'safari' | 'village' | 'hospitality';

export interface MarwariPhrase {
  id: string;
  category: Exclude<PhraseCategory, 'all'>;
  marwariPhrase: string;
  phonetic: string;
  english: string;
  contextEn: string;
}

export const MARWARI_PHRASEBOOK: MarwariPhrase[] = [
  {
    id: 'khamma-ghani',
    category: 'greetings',
    marwariPhrase: 'Khamma Ghani Sa',
    phonetic: 'Kham-maa Gha-nee Saa',
    english: 'Warm respectful greetings / Hello',
    contextEn: 'The most beloved traditional greeting across Marwar and Jawai.',
  },
  {
    id: 'ghani-khamma',
    category: 'greetings',
    marwariPhrase: 'Ghani Khamma',
    phonetic: 'Gha-nee Kham-maa',
    english: 'Warm greetings back (polite reply)',
    contextEn: 'Use this gracious reply whenever someone greets you with "Khamma Ghani".',
  },
  {
    id: 'ram-ram-sa',
    category: 'greetings',
    marwariPhrase: 'Ram Ram Sa',
    phonetic: 'Raam Raam Saa',
    english: 'Friendly everyday village greeting',
    contextEn: 'Widely used when meeting Rabari herders and village elders on morning walks.',
  },
  {
    id: 'padharo-sa',
    category: 'hospitality',
    marwariPhrase: 'Padharo Sa',
    phonetic: 'Pa-dhaa-ro Saa',
    english: 'Please come in / Welcome warmly',
    contextEn: 'You will hear this heartfelt welcome at homestays, camps, and village homes.',
  },
  {
    id: 'the-kiyan-ho',
    category: 'greetings',
    marwariPhrase: 'The Kiyan Ho Sa?',
    phonetic: 'They Kee-yaan Ho Saa?',
    english: 'How are you doing?',
    contextEn: 'Polite way to ask a local guide, driver, or shopkeeper how they are.',
  },
  {
    id: 'mhane-maaf',
    category: 'village',
    marwariPhrase: 'Mhane Maaf Karjo Sa',
    phonetic: 'Mhaa-ney Maaf Kar-jo Saa',
    english: 'Excuse me / Please pardon me',
    contextEn: 'Helpful on narrow village lanes when passing livestock or asking directions.',
  },
  {
    id: 'tharo-aabhar',
    category: 'hospitality',
    marwariPhrase: 'Tharo Ghano-Ghano Aabhar',
    phonetic: 'Thaa-ro Gha-no Gha-no Aa-bhaar',
    english: 'Thank you very much indeed',
    contextEn: 'Warm way to thank your gypsy tracker, homestay host, or tea maker.',
  },
  {
    id: 'baghero-dikhyo',
    category: 'safari',
    marwariPhrase: 'Baghero Dikhyo Kaaeen?',
    phonetic: 'Ba-ghe-ro Dikh-yo Kaa-een?',
    english: 'Was a leopard spotted nearby?',
    contextEn: 'Locals in Pali and Godwar traditionally call the leopard "Baghero" or "Pathera".',
  },
  {
    id: 'bera-katto-door',
    category: 'safari',
    marwariPhrase: 'Bera / Jawai Bandh Katto Door Hai?',
    phonetic: 'Be-raa / Ja-waai Baandh Kat-to Door Hai?',
    english: 'How far is Bera / Jawai Dam from here?',
    contextEn: 'Useful when driving along rural connector roads between villages.',
  },
  {
    id: 'magar-katha',
    category: 'safari',
    marwariPhrase: 'Magarmachh Kathe Dikhela?',
    phonetic: 'Ma-gar-machh Ka-they Di-khe-laa?',
    english: 'Where can marsh crocodiles be seen?',
    contextEn: 'Ask near Jawai Dam banks during late morning when crocodiles bask on rocks.',
  },
  {
    id: 'photo-le-saku',
    category: 'village',
    marwariPhrase: 'Main Thari Ek Photo Le Sakoon Kaaeen?',
    phonetic: 'Main Thaa-ree Ek Photo Ley Sa-koon Kaa-een?',
    english: 'May I kindly take your photograph?',
    contextEn: 'Always ask respectfully before taking portraits in Rabari villages.',
  },
  {
    id: 'chai-malela',
    category: 'hospitality',
    marwariPhrase: 'Athe Badhiya Chai Malela Kaaeen?',
    phonetic: 'A-they Ba-dhi-yaa Chai Ma-le-laa Kaa-een?',
    english: 'Can we get good local tea here?',
    contextEn: 'Perfect after chilly 6 AM winter safaris around Bera or Sumerpur.',
  },
  {
    id: 'jawai-ghano-footro',
    category: 'hospitality',
    marwariPhrase: 'Jawai Ghano Footro Hai Sa!',
    phonetic: 'Ja-waai Gha-no Foo-tro Hai Saa!',
    english: 'Jawai is truly beautiful!',
    contextEn: '"Footro" means beautiful/lovely in Marwari—locals love hearing this compliment.',
  },
  {
    id: 'dhire-chalo',
    category: 'village',
    marwariPhrase: 'Thoda Dheere Chalo Sa, Aage Revad Hai',
    phonetic: 'Tho-daa Dhee-rey Chaa-lo Saa, Aa-gey Re-vad Hai',
    english: 'Please drive slowly, a flock of sheep is ahead',
    contextEn: '"Revad" refers to a Rabari pastoral herd crossing village lanes.',
  },
];
