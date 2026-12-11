export type GalleryCategory = 'all' | 'dam' | 'wildlife' | 'birds' | 'villages' | 'nights';

export interface GalleryPhoto {
  id: string;
  src: string;
  category: Exclude<GalleryCategory, 'all'>;
  titleEn: string;
  titleHi: string;
  captionEn: string;
  captionHi: string;
  locationEn: string;
  locationHi: string;
  featured?: boolean;
}

export const GALLERY_CATEGORIES: {
  id: GalleryCategory;
  labelEn: string;
  labelHi: string;
}[] = [
  { id: 'all', labelEn: 'All Photos', labelHi: 'सभी फ़ोटो' },
  { id: 'dam', labelEn: 'Jawai Dam', labelHi: 'जवाई बांध' },
  { id: 'wildlife', labelEn: 'Leopards & Hills', labelHi: 'लेपर्ड व पहाड़ियां' },
  { id: 'birds', labelEn: 'Birds & Wildlife', labelHi: 'पक्षी व वन्यजीव' },
  { id: 'villages', labelEn: 'Villages & Culture', labelHi: 'गांव व संस्कृति' },
  { id: 'nights', labelEn: 'Camps & Journeys', labelHi: 'कैंप व यात्रा' },
];

export const JAWAI_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'leopard-golden-boulder',
    src: '/src/assets/images/jawai_leopard_boulder_1796976610054.jpg',
    category: 'wildlife',
    titleEn: 'Dawn Watch on Jawai Granite',
    titleHi: 'जवाई की ग्रेनाइट चट्टान पर भोर का दृश्य',
    captionEn:
      'Wild Indian leopards are famously comfortable resting atop sun-warmed granite domes across the Bera and Jawai hills.',
    captionHi:
      'बेरा और जवाई की प्राचीन ग्रेनाइट चट्टानों पर सुबह की धूप सेंकते लेपर्ड इस क्षेत्र की अनोखी पहचान हैं।',
    locationEn: 'Bera Granite Hills, Jawai',
    locationHi: 'बेरा ग्रेनाइट पहाड़ियां, जवाई',
    featured: true,
  },
  {
    id: 'jawai-dam-reflection',
    src: '/src/assets/images/jawai_dam_reflection_1796976611023.jpg',
    category: 'dam',
    titleEn: 'Mirror Waters of Jawai Reservoir',
    titleHi: 'जवाई जलाशय का शांत दर्पण दृश्य',
    captionEn:
      'Early morning stillness turns the expansive Jawai Dam basin into a golden mirror framed by ancient Aravalli outcrops.',
    captionHi:
      'सुबह की शांत हवा में जवाई बांध का जलाशय सुनहरे दर्पण की तरह अरावली की पहाड़ियों को प्रतिबिंबित करता है।',
    locationEn: 'Jawai Dam, Pali District',
    locationHi: 'जवाई बांध, पाली ज़िला',
    featured: true,
  },
  {
    id: 'safari-track-boulders',
    src: '/src/assets/images/jawai_safari_track_1796976611370.jpg',
    category: 'wildlife',
    titleEn: 'Morning 4x4 Trail Through Boulder Country',
    titleHi: 'ग्रेनाइट पहाड़ियों के बीच सुबह का सफारी मार्ग',
    captionEn:
      'Winding countryside tracks lead travelers past weathered rock formations, dry winter grass, and tranquil rural pastures.',
    captionHi:
      'चट्टानी पहाड़ियों और सुनहरी घास के बीच से गुज़रते कच्चे रास्ते जवाई सफारी को बेहद रोमांचक बनाते हैं।',
    locationEn: 'Jawai Leopard Country, Bera',
    locationHi: 'जवाई लेपर्ड क्षेत्र, बेरा',
    featured: true,
  },
  {
    id: 'winter-demoiselle-cranes',
    src: '/src/assets/images/jawai_cranes_winter_1796976639782.jpg',
    category: 'birds',
    titleEn: 'Winter Migratory Cranes at Sunrise',
    titleHi: 'सर्दियों में जवाई बांध पर प्रवासी कुरजां पक्षी',
    captionEn:
      'From November to February, shallow reservoir inlets welcome flocks of demoiselle cranes and bar-headed geese.',
    captionHi:
      'नवंबर से फरवरी के बीच जवाई बांध के किनारे कुरजां (डेमोइसेल क्रेन) और प्रवासी पक्षियों के झुंड दिखाई देते हैं।',
    locationEn: 'Jawai Dam Shoreline',
    locationHi: 'जवाई बांध किनारा',
    featured: true,
  },
  {
    id: 'rabari-shepherd-heritage',
    src: '/src/assets/images/jawai_rabari_shepherd_1796976643098.jpg',
    category: 'villages',
    titleEn: 'Rabari Pastoral Heritage of Marwar',
    titleHi: 'मारवाड़ की रबारी पशुपालक परंपरा',
    captionEn:
      'Crimson turbans and centuries-old pastoral harmony define everyday village life across Bera, Sena, and Perwa.',
    captionHi:
      'लाल साफा और प्रकृति के साथ सौहार्दपूर्ण जीवनशैली बेरा, सेना और परवा गांवों की जीवंत सांस्कृतिक धरोहर है।',
    locationEn: 'Sena – Bera Village Belt',
    locationHi: 'सेना – बेरा ग्रामीण क्षेत्र',
    featured: true,
  },
  {
    id: 'sunset-panorama-dam',
    src: '/src/assets/images/jawai_sunset_panorama_1796976672616.jpg',
    category: 'dam',
    titleEn: 'Fiery Dusk Over Jawai Dam',
    titleHi: 'जवाई बांध पर सुनहरा सूर्यास्त',
    captionEn:
      'Amber and violet evening skies paint the reservoir waters as silhouettes of granite ridges rise along the horizon.',
    captionHi:
      'शाम के समय नारंगी और बैंगनी आकाश की झलक शांत जलाशय और पहाड़ियों पर अद्भुत दृश्य रचती है।',
    locationEn: 'Jawai Reservoir Overlook',
    locationHi: 'जवाई जलाशय व्यूपॉइंट',
    featured: true,
  },
  {
    id: 'leopard-sunrise-ridge',
    src: '/src/assets/images/jawai_leopard_ridge_1796976610621.jpg',
    category: 'wildlife',
    titleEn: 'Silhouette on the Aravalli Crest',
    titleHi: 'सूर्योदय की आभा में चट्टान पर लेपर्ड',
    captionEn:
      'High rocky ridges overlooking the Jawai valley serve as natural vantage points at first light and twilight.',
    captionHi:
      'जवाई घाटी के ऊपर ऊंची पहाड़ी चोटियां सुबह और शाम के समय वन्यजीवों के लिए प्राकृतिक ऊंचा स्थान बनती हैं।',
    locationEn: 'Perwa & Bera Ridges',
    locationHi: 'परवा व बेरा पहाड़ियां',
  },
  {
    id: 'jawai-dam-morning-mist',
    src: '/src/assets/images/jawai_dam_mist_1796976611628.jpg',
    category: 'dam',
    titleEn: 'Winter Mist Across the Lake',
    titleHi: 'सर्दियों की सुबह झील पर हल्की धुंध',
    captionEn:
      'Crisp December mornings blanket the reservoir surface in gentle golden mist as the sun clears the eastern hills.',
    captionHi:
      'दिसंबर की ठंडी सुबह में सूरज की पहली किरणों के साथ जवाई बांध के पानी पर कोमल धुंध तैरती दिखाई देती है।',
    locationEn: 'Jawai Bandh Lake',
    locationHi: 'जवाई बांध झील',
  },
  {
    id: 'monsoon-emerald-hills',
    src: '/src/assets/images/jawai_monsoon_hills_1796976612363.jpg',
    category: 'dam',
    titleEn: 'Monsoon Greens & Full Reservoir',
    titleHi: 'मानसून में हरी-भरी जवाई पहाड़ियां',
    captionEn:
      'July to September transforms the dry granite hills into lush emerald slopes beneath rolling silver monsoon clouds.',
    captionHi:
      'जुलाई से सितंबर के बीच मानसून की बारिश से जवाई की पहाड़ियां हरियाली की चादर ओढ़ लेती हैं।',
    locationEn: 'Jawai Catchment Hills',
    locationHi: 'जवाई जलग्रहण पहाड़ियां',
  },
  {
    id: 'dam-masonry-embankment',
    src: '/src/assets/images/jawai_dam_spillway_1796976612548.jpg',
    category: 'dam',
    titleEn: 'Historic Stone Dam Embankment',
    titleHi: 'जवाई बांध की ऐतिहासिक पत्थर की दीवार',
    captionEn:
      'Built in the mid-20th century, the masonry dam wall offers sweeping panoramic views across western Rajasthan’s largest reservoir.',
    captionHi:
      'पश्चिमी राजस्थान के सबसे बड़े जलाशय जवाई बांध की ऐतिहासिक दीवार से चारों ओर का विहंगम दृश्य दिखाई देता है।',
    locationEn: 'Jawai Bandh Main Wall',
    locationHi: 'जवाई बांध मुख्य दीवार',
  },
  {
    id: 'mugger-crocodile-basking',
    src: '/src/assets/images/jawai_mugger_crocodile_1796976642418.jpg',
    category: 'birds',
    titleEn: 'Marsh Crocodile on Sunlit Granite',
    titleHi: 'चट्टान पर धूप सेंकता मगरमच्छ',
    captionEn:
      'Jawai Dam is home to a healthy population of Indian mugger crocodiles often spotted basking calmly on rocky waterbanks.',
    captionHi:
      'जवाई बांध के शांत पानी और चट्टानी किनारों पर भारतीय मगरमच्छ आसानी से धूप सेंकते देखे जा सकते हैं।',
    locationEn: 'Jawai Dam Rocky Banks',
    locationHi: 'जवाई बांध चट्टानी तट',
  },
  {
    id: 'flamingos-dawn-inlet',
    src: '/src/assets/images/jawai_flamingos_water_1796976641504.jpg',
    category: 'birds',
    titleEn: 'Greater Flamingos in Golden Shallows',
    titleHi: 'सुनहरे पानी में राजहंस (फ्लेमिंगो)',
    captionEn:
      'Winter waterbirds bring delicate pink reflections to the quiet bays around Jawai’s granite islands.',
    captionHi:
      'सर्दियों में जवाई के शांत उथले किनारों पर गुलाबी फ्लेमिंगो पक्षी फोटोग्राफरों का मन मोह लेते हैं।',
    locationEn: 'Jawai Wetland Inlets',
    locationHi: 'जवाई वेटलैंड क्षेत्र',
  },
  {
    id: 'peacock-stone-wall',
    src: '/src/assets/images/jawai_peacock_dawn_1796976643760.jpg',
    category: 'birds',
    titleEn: 'Peacock Calls at Village Dawn',
    titleHi: 'गांव की सुबह और राष्ट्रीय पक्षी मोर',
    captionEn:
      'Mornings across Pali district open with the echoing calls of peacocks perched along traditional dry-stone walls.',
    captionHi:
      'पाली ज़िले के गांवों में दिन की शुरुआत पत्थर की दीवारों पर बैठे मोरों की मधुर आवाज़ के साथ होती है।',
    locationEn: 'Bisalpur & Sena Countryside',
    locationHi: 'बिसलपुर व सेना ग्रामीण क्षेत्र',
  },
  {
    id: 'hilltop-shrine-sunrise',
    src: '/src/assets/images/jawai_hilltop_temple_1796976644584.jpg',
    category: 'villages',
    titleEn: 'Hilltop Shrine Above the Granite Valley',
    titleHi: 'ग्रेनाइट शिखर पर शांत ग्रामीण मंदिर',
    captionEn:
      'Small whitewashed temples perched atop massive boulders reflect the deep spiritual bond between local villages and the hills.',
    captionHi:
      'ऊंची चट्टानों के शिखर पर बने छोटे मंदिर स्थानीय लोगों की आस्था और प्रकृति से गहरे जुड़ाव का प्रतीक हैं।',
    locationEn: 'Jawai Foothill Shrines',
    locationHi: 'जवाई पहाड़ी मंदिर क्षेत्र',
  },
  {
    id: 'village-stone-lanes',
    src: '/src/assets/images/jawai_village_walls_1796976644596.jpg',
    category: 'villages',
    titleEn: 'Dry-Stone Lanes & Rural Farms',
    titleHi: 'पत्थर की मुंडेर और शांत ग्रामीण पगडंडियां',
    captionEn:
      'Hand-stacked stone walls line quiet country roads leading between mustard fields and towering rounded rock domes.',
    captionHi:
      'खेतों के किनारे पत्थर से बनी पारंपरिक दीवारें और पीछे विशाल चट्टानें जवाई के गांवों को बेहद खूबसूरत बनाती हैं।',
    locationEn: 'Sena & Bijapur Villages',
    locationHi: 'सेना व बीजापुर गांव',
  },
  {
    id: 'wilderness-tents-dusk',
    src: '/src/assets/images/jawai_luxury_tent_dusk_1796976668934.jpg',
    category: 'nights',
    titleEn: 'Lantern-Lit Camp Atmosphere at Dusk',
    titleHi: 'शाम के समय लालटेन की रोशनी में कैंपिंग माहौल',
    captionEn:
      'Countryside tented camps around Jawai blend quietly into granite outcrops with warm lantern glow after sunset.',
    captionHi:
      'जवाई के आसपास ग्रामीण टेंटेड कैंप्स में शाम ढलते ही लालटेन की गर्म रोशनी और शांत वातावरण अनुभव होता है।',
    locationEn: 'Jawai Countryside Belt',
    locationHi: 'जवाई ग्रामीण कैंप क्षेत्र',
  },
  {
    id: 'milky-way-granite',
    src: '/src/assets/images/jawai_starry_sky_1796976671955.jpg',
    category: 'nights',
    titleEn: 'Stargazing Under Clear Marwar Skies',
    titleHi: 'जवाई के स्वच्छ आकाश में तारों भरी रात',
    captionEn:
      'Minimal urban light pollution makes rural Jawai a serene retreat for night-sky photography and stargazing.',
    captionHi:
      'शहर के शोर और रोशनी से दूर जवाई का साफ रात का आसमान तारों को निहारने और फोटोग्राफी के लिए शानदार है।',
    locationEn: 'Bera & Perwa Night Sky',
    locationHi: 'बेरा व परवा रात्रि आकाश',
  },
  {
    id: 'bonfire-courtyard-dusk',
    src: '/src/assets/images/jawai_bonfire_evening_1796976670925.jpg',
    category: 'nights',
    titleEn: 'Winter Evenings by the Warm Hearth',
    titleHi: 'सर्द शामें और अलाव के पास सुकून',
    captionEn:
      'Cool Rajasthan winter evenings invite quiet conversations beside warm stone courtyards facing the Aravalli silhouette.',
    captionHi:
      'राजस्थान की ठंडी शामों में पहाड़ियों के सामने बैठकर अलाव और शांत माहौल का आनंद लेना यादगार होता है।',
    locationEn: 'Jawai Hills Foothills',
    locationHi: 'जवाई पहाड़ी तलहटी',
  },
  {
    id: 'ancient-granite-caves',
    src: '/src/assets/images/jawai_granite_caves_1796976671725.jpg',
    category: 'wildlife',
    titleEn: 'Ancient Weathered Granite Overhangs',
    titleHi: 'करोड़ों वर्ष पुरानी प्राकृतिक ग्रेनाइट गुफाएं',
    captionEn:
      'Millions of years of erosion sculpted smooth boulders and natural rock caves that make Jawai geologically unique in India.',
    captionHi:
      'प्राकृतिक क्षरण से बनी गोल चट्टानें और गुफाएं जवाई को पूरे भारत में भूवैज्ञानिक रूप से अनूठा बनाती हैं।',
    locationEn: 'Jawai Granite Formations',
    locationHi: 'जवाई ग्रेनाइट चट्टान क्षेत्र',
  },
  {
    id: 'ranakpur-aravalli-road',
    src: '/src/assets/images/jawai_ranakpur_road_1796976672842.jpg',
    category: 'nights',
    titleEn: 'Scenic Drive Toward Ranakpur & Udaipur',
    titleHi: 'जवाई से रणकपुर और उदयपुर का सुरम्य मार्ग',
    captionEn:
      'Tree-lined foothill roads connect Jawai smoothly with Ranakpur Jain Temple, Kumbhalgarh, and Udaipur.',
    captionHi:
      'हरियाली से घिरी पहाड़ी सड़कें जवाई को रणकपुर जैन मंदिर, कुंभलगढ़ और उदयपुर से खूबसूरती से जोड़ती हैं।',
    locationEn: 'Jawai – Ranakpur Road',
    locationHi: 'जवाई – रणकपुर मार्ग',
  },
  {
    id: 'kulhad-chai-sunrise',
    src: '/src/assets/images/jawai_chai_morning_1796976672653.jpg',
    category: 'nights',
    titleEn: 'Morning Kulhad Chai Overlooking the Hills',
    titleHi: 'पहाड़ियों के सामने सुबह की गरमा-गरम कुल्हड़ चाय',
    captionEn:
      'Nothing captures slow travel in Rajasthan quite like spiced clay-cup chai during a crisp morning pause near Jawai Dam.',
    captionHi:
      'सुबह की ताज़ी हवा में जवाई की पहाड़ियों को देखते हुए मिट्टी के कुल्हड़ में मसाला चाय का स्वाद अनमोल होता है।',
    locationEn: 'Jawai Sunrise Overlook',
    locationHi: 'जवाई सूर्योदय व्यूपॉइंट',
  },
  {
    id: 'jawai-dam-golden-hero',
    src: '/src/assets/images/jawai_dam_hero_1796904789304.jpg',
    category: 'dam',
    titleEn: 'First Light Across the Jawai Basin',
    titleHi: 'जवाई जलाशय पर सूर्योदय की पहली किरण',
    captionEn:
      'Expansive reservoir waters meet warm sunlit rock formations across the heart of Pali district.',
    captionHi:
      'पाली ज़िले के केंद्र में फैला विशाल जलाशय और सुबह की सुनहरी धूप में चमकती चट्टानें।',
    locationEn: 'Jawai Dam, 25.09°N 73.15°E',
    locationHi: 'जवाई बांध, पाली',
  },
  {
    id: 'granite-hills-panorama',
    src: '/src/assets/images/jawai_granite_hills_1796904786675.jpg',
    category: 'wildlife',
    titleEn: 'Rolling Granite Ridges of Bera',
    titleHi: 'बेरा की विशाल ग्रेनाइट पहाड़ियां',
    captionEn:
      'Open scrubland and smooth rocky hills stretch toward the horizon where wildlife and villages coexist peacefully.',
    captionHi:
      'खुले मैदान और चिकनी ग्रेनाइट पहाड़ियां जहां वन्यजीव और ग्रामीण समाज सदियों से साथ रहते हैं।',
    locationEn: 'Bera – Jawai Valley',
    locationHi: 'बेरा – जवाई घाटी',
  },
  {
    id: 'marwar-countryside-dusk',
    src: '/src/assets/images/jawai_countryside_dusk_1796904786751.jpg',
    category: 'villages',
    titleEn: 'Quiet Twilight in Rural Marwar',
    titleHi: 'ग्रामीण मारवाड़ में शांत गोधूलि बेला',
    captionEn:
      'As dusk settles over Sumerpur and Jawai Bandh, soft golden hues wash across quiet village pathways.',
    captionHi:
      'सुमेरपुर और जवाई बांध के आसपास शाम ढलते ही ग्रामीण पगडंडियों पर सुनहरी शांति छा जाती है।',
    locationEn: 'Jawai Bandh – Sumerpur',
    locationHi: 'जवाई बांध – सुमेरपुर',
  },
];
