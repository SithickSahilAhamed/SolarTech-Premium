export type Localized = { en: string; ta: string };
export const l = (en: string, ta: string): Localized => ({ en, ta });

export const business = {
  name: 'HI TECH SOLAR ENERGY SOLUTION',
  phone: '+91 98435 28391',
  address: 'St Mary’s Complex, 8, Alangayam Cross Road, near Arun Gas Agency, Dr. B.R. Ambedkar Nagar, Amburpettai, Vaniyambadi, Tamil Nadu 635751',
  addressTa: 'செயின்ட் மேரீஸ் காம்ப்ளக்ஸ், 8, ஆலங்காயம் குறுக்குச் சாலை, அருண் கேஸ் ஏஜென்சி அருகில், டாக்டர் பி.ஆர். அம்பேத்கர் நகர், அம்பூர்பேட்டை, வாணியம்பாடி, தமிழ்நாடு 635751',
  hours: 'Monday – Saturday, 9 AM – 8 PM',
  hoursTa: 'திங்கள் முதல் சனி வரை, காலை 9 – இரவு 8 மணி',
  whatsapp: '',
  hero: '',
  storefront: '',
  logo: '',
};

export const listing = 'https://www.google.com/maps/place/HI+TECH+SOLAR+ENERGY+SOLUTION/@12.6854252,78.6242666,16.5z/data=!4m6!3m5!1s0x3bada98892428317:0xecb9ac60c76eac5c!8m2!3d12.6844137!4d78.62739!16s%2Fg%2F11sw_tm9nf';
export const location = { latitude: 12.6844137, longitude: 78.62739 };
export const directions = 'https://www.google.com/maps/dir/?api=1&destination=12.6844137%2C78.62739';
export const subsidyPortal = 'https://pmsuryaghar.gov.in/';
export const subsidyGuide = 'https://mnre.gov.in/static/uploads/2025/07/5307df6a2e5fa7bdf8a5efa80a5ab29c.pdf';
export const defaultMessage = 'Hello HI TECH SOLAR ENERGY SOLUTION, I am interested in your solar energy services. Please share more details regarding installation, pricing and consultation.';
export const statuses = ['New', 'Contacted', 'Site Visit Scheduled', 'Quotation Sent', 'Confirmed', 'Completed', 'Closed'] as const;

export interface Topic {
  slug: string;
  title: Localized;
  description: Localized;
  benefit: Localized;
  icon: string;
  category: string;
  image?: string;
  specifications?: Localized;
  faq?: { question: Localized; answer: Localized }[];
}

const topic = (slug: string, category: string, icon: string, title: Localized, description: Localized, benefit: Localized): Topic =>
  ({ slug, category, icon, title, description, benefit });

export const services = [
  topic('residential-rooftop-solar', 'solar', 'house', l('Residential Rooftop Solar', 'வீட்டு மேற்கூரை சூரிய மின்சாரம்'), l('Explore a rooftop system sized around your home’s electricity use and available roof space.', 'வீட்டின் மின் பயன்பாட்டுக்கும் மேற்கூரை இடத்துக்கும் பொருத்தமான அமைப்பைத் தேர்ந்தெடுக்கலாம்.'), l('Generate electricity on your own roof and potentially lower your power bill.', 'உங்கள் மேற்கூரையிலேயே மின்சாரம் உற்பத்தி செய்து, மின் கட்டணத்தைக் குறைக்கலாம்.')),
  topic('commercial-solar', 'solar', 'building-2', l('Commercial Solar', 'வணிக சூரிய மின்சாரம்'), l('Plan a system around daytime demand, operating hours and the roof area of your premises.', 'பகல் நேர மின் தேவை, வேலை நேரம், மேற்கூரை பரப்பளவைப் பொறுத்து திட்டமிடுங்கள்.'), l('Use daytime solar generation for a portion of your business electricity demand.', 'வணிகத்தின் பகல் நேர மின் தேவையின் ஒரு பகுதியை சூரிய மின்சாரம் மூலம் பூர்த்தி செய்யலாம்.')),
  topic('on-grid-solar', 'solar', 'network', l('On-Grid Solar', 'மின் வலையுடன் இணைந்த சூரிய அமைப்பு'), l('A grid-connected system uses solar electricity alongside the utility supply.', 'மின் வாரிய விநியோகத்துடன் இணைந்து சூரிய மின்சாரத்தைப் பயன்படுத்தும் அமைப்பு.'), l('Use solar electricity at home while keeping the utility connection.', 'மின் வாரிய இணைப்பைத் தொடர்ந்து வைத்துக்கொண்டு சூரிய மின்சாரத்தைப் பயன்படுத்தலாம்.')),
  topic('off-grid-solar', 'solar', 'battery-charging', l('Off-Grid Solar', 'தனித்த சூரிய மின் அமைப்பு'), l('Combine solar panels and storage for a site that operates independently of the grid.', 'மின் வலையின்றி இயங்கும் இடத்துக்கு சூரியப் பலகைகளையும் மின்கலத்தையும் இணைக்கலாம்.'), l('Provide electricity at sites with limited or unavailable utility access.', 'மின் வாரிய இணைப்பு இல்லாத அல்லது குறைவாக உள்ள இடங்களிலும் மின்சாரம் பெறலாம்.')),
  topic('hybrid-solar', 'solar', 'zap', l('Hybrid Solar', 'கலப்பு சூரிய மின் அமைப்பு'), l('A hybrid system integrates solar, utility power and compatible battery storage.', 'சூரிய மின்சாரம், மின் வாரிய மின்சாரம், பொருத்தமான மின்கலம் ஆகியவற்றை இணைக்கும் அமைப்பு.'), l('Plan backup for selected circuits based on their actual power needs.', 'தேர்ந்தெடுக்கப்பட்ட மின்சுற்றுகளுக்கு அவற்றின் தேவைக்கு ஏற்ப மாற்று மின்சாரம் திட்டமிடலாம்.')),
  topic('solar-water-heaters', 'heating', 'droplets', l('Solar Water Heating', 'சூரிய நீர் சூடாக்கம்'), l('Compare ways to use sunlight for hot water in your home or premises.', 'வீடு அல்லது வணிக வளாகத்துக்குத் தேவையான சூடான நீரைச் சூரிய வெப்பத்தில் பெறுவதற்கான வழிகளை ஒப்பிடுங்கள்.'), l('Reduce reliance on electric water heating when sunlight is available.', 'சூரிய ஒளி கிடைக்கும் நேரத்தில் மின் நீர் சூடாக்கத்தின் தேவையைக் குறைக்கலாம்.')),
  topic('solar-panel-installation', 'solar', 'panels-top-left', l('Solar Panel Installation', 'சூரியப் பலகை நிறுவல்'), l('Consider roof suitability, shading, mounting and electrical integration before installation.', 'நிறுவலுக்கு முன் கூரையின் பொருத்தம், நிழல், பொருத்தும் கட்டமைப்பு, மின் இணைப்பைக் கவனிக்க வேண்டும்.'), l('A site assessment helps identify safe mounting options and suitable panel placement.', 'தள ஆய்வு பாதுகாப்பான பொருத்தும் முறையையும் பலகைகளுக்கான இடத்தையும் கண்டறிய உதவும்.')),
  topic('solar-panel-maintenance', 'solar', 'wrench', l('Solar Panel Maintenance', 'சூரியப் பலகை பராமரிப்பு'), l('Discuss inspection, performance checks and suitable cleaning for an existing system.', 'ஏற்கெனவே உள்ள அமைப்பின் ஆய்வு, செயல்திறன் சோதனை, சுத்தம் செய்வது குறித்து விவாதிக்கலாம்.'), l('Regular checks can identify issues that reduce solar generation.', 'வழக்கமான சோதனைகள் சூரிய மின் உற்பத்தியைக் குறைக்கும் சிக்கல்களை அடையாளம் காண உதவும்.')),
  topic('inverters-batteries', 'power', 'battery-charging', l('Inverters & Batteries', 'இன்வெர்ட்டர்கள் மற்றும் மின்கலங்கள்'), l('Explore inverter and battery options for your essential loads and backup needs.', 'அத்தியாவசிய மின் சுமைக்கும் மாற்று மின் தேவைக்கும் ஏற்ற இன்வெர்ட்டர், மின்கலத் தேர்வுகளை ஆராயுங்கள்.'), l('Size backup for the devices you need to keep running during an outage.', 'மின் தடையின்போது இயங்க வேண்டிய சாதனங்களுக்கு ஏற்ற மாற்று மின் அமைப்பைத் திட்டமிடலாம்.')),
  topic('water-level-controllers', 'water', 'waves', l('Water Level Controllers', 'நீர் மட்டக் கட்டுப்படுத்திகள்'), l('Explore automatic pump control based on the levels in your tank and water source.', 'தொட்டி மற்றும் நீர் மூலத்தின் மட்டத்துக்கு ஏற்ப பம்பைத் தானாகக் கட்டுப்படுத்தும் வழிகளை ஆராயுங்கள்.'), l('Reduce manual pump switching and help prevent overflows.', 'பம்பை கையால் இயக்கும் தேவையைக் குறைத்து, தொட்டி நிரம்பி வழிவதைத் தடுக்க உதவும்.')),
  topic('sump-tank-automation', 'water', 'settings-2', l('Sump & Tank Automation', 'தரைத் தொட்டி மற்றும் மேல்நிலைத் தொட்டி தானியக்கம்'), l('Coordinate pump operations between a sump and overhead water tank.', 'தரைத் தொட்டி மற்றும் மேல்நிலைத் தொட்டிக்கு இடையிலான பம்ப் இயக்கத்தை ஒருங்கிணைக்கலாம்.'), l('Use level sensing to coordinate water transfer and protect compatible pumps.', 'நீர் மட்ட உணரிகள் மூலம் நீர் மாற்றத்தைச் சீரமைத்து, பொருத்தமான பம்புகளைப் பாதுகாக்கலாம்.')),
  topic('borewell-electrical', 'water', 'plug-zap', l('Borewell & Electrical Solutions', 'ஆழ்துளைக் கிணறு மற்றும் மின் தீர்வுகள்'), l('Discuss power supply, pump controls and protection suited to your site.', 'தளத்துக்கு ஏற்ற மின் விநியோகம், பம்ப் கட்டுப்பாடுகள் மற்றும் பாதுகாப்பு பற்றி விவாதிக்கலாம்.'), l('Match control and protection equipment to motor and site requirements.', 'மோட்டார் மற்றும் தளத் தேவைக்கு ஏற்ற கட்டுப்பாட்டு, பாதுகாப்புச் சாதனங்களைத் தேர்ந்தெடுக்கலாம்.')),
];

export const products = [
  topic('solar-panels','solar','panels-top-left',l('Solar Panels','சூரியப் பலகைகள்'),l('Photovoltaic modules for rooftop systems.','மேற்கூரை அமைப்புகளுக்கான சூரிய மின் தொகுதிகள்.'),l('Ask about module wattage, dimensions and compatibility.','பலகையின் வாட் அளவு, பரிமாணம், பொருத்தம் பற்றிக் கேளுங்கள்.')),
  topic('solar-inverters','power','zap',l('Solar Inverters','சூரிய இன்வெர்ட்டர்கள்'),l('Equipment that converts panel output into usable AC electricity.','பலகையிலிருந்து கிடைக்கும் மின்சாரத்தைப் பயன்பாட்டுக்குரிய மாற்று மின்சாரமாக மாற்றும் சாதனம்.'),l('Ask about AC capacity, phase and supported operating modes.','AC திறன், பேஸ், இயக்க வகைகளைப் பற்றிக் கேளுங்கள்.')),
  topic('solar-batteries','power','battery-charging',l('Solar Batteries','சூரிய மின்கலங்கள்'),l('Energy storage for compatible solar and backup systems.','பொருந்தக்கூடிய சூரிய மற்றும் மாற்று மின் அமைப்புகளுக்கான மின்சேமிப்பு.'),l('Ask about usable capacity, chemistry and compatible inverters.','பயன்படுத்தக்கூடிய கொள்ளளவு, மின்கல வகை, பொருந்தும் இன்வெர்ட்டர்களைப் பற்றிக் கேளுங்கள்.')),
  topic('solar-water-heaters','heating','droplets',l('Solar Water Heaters','சூரிய நீர் சூடாக்கிகள்'),l('Solar thermal equipment for domestic hot water.','வீட்டின் சூடான நீர்த் தேவைக்கான சூரிய வெப்பச் சாதனம்.'),l('Ask about tank capacity, collector type and water pressure compatibility.','தொட்டிக் கொள்ளளவு, வெப்பச் சேகரிப்பான் வகை, நீர் அழுத்தப் பொருத்தம் பற்றிக் கேளுங்கள்.')),
  topic('solar-ups','power','plug-zap',l('Solar UPS Systems','சூரிய UPS அமைப்புகள்'),l('Power backup equipment for selected loads.','தேர்ந்தெடுத்த மின் சுமைகளுக்கான மாற்று மின் சாதனங்கள்.'),l('Ask about output rating, transfer time and backup duration.','வெளியீட்டுத் திறன், மின்மாற்ற நேரம், மின்காப்பு நீடிப்பு பற்றிக் கேளுங்கள்.')),
  topic('water-controllers','water','waves',l('Water Level Controllers','நீர் மட்டக் கட்டுப்படுத்திகள்'),l('Sensing and control equipment for pumps and tanks.','பம்புகள், தொட்டிகளுக்கான உணரியும் கட்டுப்பாட்டுச் சாதனமும்.'),l('Ask about supported sensors, pump rating and power supply.','பொருந்தும் உணரிகள், பம்ப் திறன், மின் விநியோகம் பற்றிக் கேளுங்கள்.')),
  topic('solar-accessories','solar','wrench',l('Solar Accessories','சூரிய அமைப்புத் துணைப்பொருட்கள்'),l('Mounting, cabling and protection equipment for solar systems.','சூரிய அமைப்புகளுக்கான பொருத்தும் கட்டமைப்பு, கேபிள்கள், பாதுகாப்புப் பொருட்கள்.'),l('Ask about dimensions, ratings and system compatibility.','அளவுகள், திறன் மதிப்பீடுகள், அமைப்புப் பொருத்தம் பற்றிக் கேளுங்கள்.')),
];

export const projectCategories = {
  residential: l('Residential', 'வீட்டு நிறுவல்கள்'),
  commercial: l('Commercial', 'வணிக நிறுவல்கள்'),
  heating: l('Solar Water Heating', 'சூரிய நீர் சூடாக்கம்'),
  electrical: l('Electrical', 'மின் பணிகள்'),
  water: l('Water Automation', 'நீர் தானியக்கம்'),
};

export const phases = [
  l('Customer Enquiry', 'வாடிக்கையாளர் விசாரணை'), l('Requirement Analysis', 'தேவை ஆய்வு'),
  l('Site Inspection', 'தள ஆய்வு'), l('Design & Quotation', 'வடிவமைப்பு, விலைப்புள்ளி'),
  l('Installation', 'நிறுவல்'), l('Testing & Commissioning', 'சோதனை, இயக்கத் தொடக்கம்'),
  l('After-Sales Support', 'விற்பனைக்குப் பிந்தைய ஆதரவு'),
];

export interface Photo {
  src: string;
  preview?: string;
  alt: Localized;
  category: string;
  author?: Attribution[];
  original?: string;
  flag?: string;
  reviewUrl?: string;
  credit?: string;
}
export interface Project {
  slug: string;
  title: Localized;
  category: keyof typeof projectCategories;
  place: Localized;
  capacity: string;
  requirement: Localized;
  solution: Localized;
  photos: Photo[];
}
export interface Attribution { name: string; profile?: string; avatar?: string }
export interface Review {
  author: Attribution;
  rating: number;
  text: string;
  date: string;
  original: string;
  flag?: string;
}
export interface Places {
  rating?: number;
  count?: number;
  reviews: Review[];
  photos: Photo[];
  read?: string;
  write?: string;
  attribution: { provider: string; providerUri?: string }[];
}
