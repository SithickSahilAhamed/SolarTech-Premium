import { Routes } from '@angular/router';
import { l, services } from './business';
import { HomeComponent } from './home';

const loadPage = () => import('./page').then((module) => module.PageComponent);

export const publicPages = [
  { path: 'blog', title: l('Solar Guides', 'சூரிய மின் வழிகாட்டிகள்'), description: l('Practical advice for planning rooftop solar, water heating and backup power.', 'மேற்கூரை சூரிய மின்சாரம், நீர் சூடாக்கம் மற்றும் மின்காப்பைத் திட்டமிட ஆலோசனைகள்.') },
  { path: 'about', title: l('About Us', 'எங்களைப் பற்றி'), description: l('Meet Hi Tech Solar Energy Solution in Vaniyambadi, Tamil Nadu.', 'வாணியம்பாடியில் உள்ள ஹைடெக் சோலார் எனர்ஜி சொல்யூஷனைப் பற்றி அறியுங்கள்.') },
  { path: 'services', title: l('Solar & Electrical Services in Vaniyambadi', 'வாணியம்பாடியில் சூரிய மின் மற்றும் மின் சேவைகள்'), description: l('Explore rooftop, energy backup and solar water heating solutions.', 'மேற்கூரை சூரிய மின்சாரம், மின்காப்பு மற்றும் சூரிய நீர் சூடாக்கத் தீர்வுகளைப் பாருங்கள்.') },
  { path: 'products', title: l('Solar Products', 'சூரிய மின் பொருட்கள்'), description: l('Browse solar equipment categories and enquire about suitable models.', 'சூரிய மின் சாதன வகைகளைப் பார்த்து பொருத்தமான மாதிரிகளை விசாரியுங்கள்.') },
  { path: 'projects', title: l('Our Projects', 'எங்கள் பணிகள்'), description: l('View approved installation photographs and project details.', 'ஒப்புதல் அளிக்கப்பட்ட நிறுவல் படங்களையும் திட்ட விவரங்களையும் பாருங்கள்.') },
  { path: 'solar-calculator', title: l('Solar Savings Calculator', 'சூரிய மின் சேமிப்புக் கணிப்பான்'), description: l('Estimate rooftop solar size, electricity generation, costs and potential savings.', 'சூரிய மின் அமைப்பின் அளவு, உற்பத்தி, செலவு, சேமிப்பை மதிப்பிடுங்கள்.') },
  { path: 'reviews', title: l('Google Reviews', 'Google மதிப்புரைகள்'), description: l('Read customer feedback on the official Google Maps listing.', 'அதிகாரப்பூர்வ Google Maps பட்டியலில் வாடிக்கையாளர் கருத்துகளைப் படியுங்கள்.') },
  { path: 'contact', title: l('Contact Us', 'தொடர்பு கொள்ளுங்கள்'), description: l('Get directions, call the Vaniyambadi shop or send a solar enquiry.', 'வாணியம்பாடி கடைக்கான வழியைப் பெறுங்கள், அழையுங்கள் அல்லது சூரிய மின் விசாரணை அனுப்புங்கள்.') },
  { path: 'subsidy', title: l('Rooftop Solar Subsidy Guide', 'மேற்கூரை சூரிய மின் மானிய வழிகாட்டி'), description: l('Learn about PM Surya Ghar and where to check residential eligibility.', 'PM Surya Ghar மற்றும் வீட்டுத் தகுதியை எங்கு சரிபார்ப்பது என்பதை அறியுங்கள்.') },
  { path: 'privacy', title: l('Privacy Policy', 'தனியுரிமைக் கொள்கை'), description: l('How enquiry details and website data are handled.', 'விசாரணை விவரங்களும் இணையதளத் தரவும் கையாளப்படும் முறை.') },
  { path: 'terms', title: l('Terms of Use', 'பயன்பாட்டு விதிமுறைகள்'), description: l('Terms for solar estimates, enquiries and website content.', 'மதிப்பீடுகள், விசாரணைகள் மற்றும் இணைய உள்ளடக்கத்துக்கான விதிமுறைகள்.') },
];
export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Hi Tech Solar Energy Solution | Vaniyambadi' },
  ...publicPages.map((page) => ({ path: page.path, loadComponent: loadPage, data: { ...page, page: page.path } })),
  ...services.map((item) => ({
    path: 'services/' + item.slug, loadComponent: loadPage,
    data: { page: 'service', slug: item.slug, title: item.title, description: item.description },
  })),
  { path: 'services/:slug', loadComponent: loadPage, data: { page: 'service', index: false } },
  { path: 'projects/:slug', loadComponent: loadPage, data: { page: 'project', index: false } },
  { path: 'admin', loadComponent: () => import('./admin').then((admin) => admin.AdminComponent), data: { index: false } },
  { path: '**', loadComponent: loadPage, data: { page: 'missing', title: l('Page not found', 'பக்கம் கிடைக்கவில்லை'), index: false } },
];
