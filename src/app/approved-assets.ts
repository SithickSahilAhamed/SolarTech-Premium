import { l, type Localized, type Photo, type Project } from './business';

const media = '/assets/media/';
const photo = (file: string) => media + file + '.webp';

// Supplied media for the owner-review build. See LAUNCH-CHECKLIST.md for publication approval.
export const suppliedMedia = {
  hero: photo('rooftop-hero'),
  storefront: photo('shop-front'),
  services: {
    'residential-rooftop-solar': photo('rooftop-array'),
    'commercial-solar': photo('rooftop-canopy'),
    'solar-water-heaters': photo('solar-water-heater'),
    'inverters-batteries': photo('inverter'),
    'hybrid-solar': photo('battery'),
    'solar-panel-maintenance': photo('rooftop-work'),
    'solar-panel-installation': photo('rooftop-work'),
    'water-level-controllers': photo('water-controller'),
  } as Record<string, string>,
  products: {
    'solar-panels': photo('panel-detail'),
    'solar-inverters': photo('inverter'),
    'solar-batteries': photo('battery'),
    'solar-water-heaters': photo('solar-water-heater'),
    'solar-ups': photo('power-backup'),
    'water-controllers': photo('water-controller'),
  } as Record<string, string>,
};

type Film = { title: Localized; description: Localized; src: string; poster: string };
const film = (file: string, title: Localized, description: Localized): Film => ({
  title, description, src: media + file + '.mp4', poster: photo(file),
});

export const approvedAssets = {
  business: { hero: suppliedMedia.hero, storefront: suppliedMedia.storefront },
  projects: [] as Project[],
  reviewPhotos: [] as Photo[],
  installationPhotos: [
    { src: photo('raised-array'), alt: l('Raised rooftop solar array', 'உயர்த்தப்பட்ட மேற்கூரை சூரியப் பலகைகள்'), category: 'solar' },
    { src: photo('solar-water-heater'), alt: l('Rooftop solar water heater', 'மேற்கூரை சூரிய நீர் சூடாக்கி'), category: 'heating' },
    { src: photo('inverter'), alt: l('Wall-mounted inverter with electrical controls', 'மின் கட்டுப்பாடுகளுடன் சுவரில் பொருத்தப்பட்ட இன்வெர்ட்டர்'), category: 'power' },
    { src: photo('rooftop-array'), alt: l('Solar panels on a roof beside palm trees', 'தென்னை மரங்களுக்கு அருகில் மேற்கூரை சூரியப் பலகைகள்'), category: 'solar' },
  ] satisfies Photo[],
  films: [
    film('water-heater-walkthrough', l('Solar water heater', 'சூரிய நீர் சூடாக்கி'),
      l('A rooftop view of the heater tank and collectors.', 'மேற்கூரையில் உள்ள நீர்த் தொட்டி மற்றும் வெப்பச் சேகரிப்பான்களின் காட்சி.')),
    film('inverter-walkthrough', l('Inverter installation', 'இன்வெர்ட்டர் நிறுவல்'),
      l('A look at a wall-mounted inverter and its electrical controls.', 'சுவரில் பொருத்தப்பட்ட இன்வெர்ட்டர் மற்றும் அதன் மின் கட்டுப்பாடுகளின் காட்சி.')),
  ],
};
