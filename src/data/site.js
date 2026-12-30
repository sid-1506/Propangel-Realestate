// All company facts below come from the old propangel.com (see ../company-data.md).
// Pictures are the projects' own: `photo` is [project slug, picture key in media.json].
import { newProjects } from './projects';

export const company = {
  name: 'PropAngel',
  legalLine: 'Real Estate Agency in Mira Road',
  rera: 'A51700042696',
  founder: 'Pardeep Madhyani',
  phoneDisplay: '+91 84510 11999',
  phoneHref: 'tel:+918451011999',
  whatsappNumber: '918451011999',
  email: 'propangel@gmail.com',
  address:
    'Office no. 204, Wing T2, JP North Imperia, Vinay Nagar Rd, Kashimira, Mira Road East, Thane, Mira Bhayandar, Maharashtra 401107',
  addressShort: 'Office 204, Wing T2, JP North Imperia, Mira Road East',
  mapsLink: 'https://maps.app.goo.gl/wigyHgmYUfSCW9Mq8',
  mapEmbed:
    'https://maps.google.com/maps?q=Prop%20Angel%20Imperia%2C%20Office%20no.%20204%2C%20Wing%20T2%2C%20JP%20North%20Rd%2C%20Vinay%20Nagar%2C%20Mira%20Road%20East%2C%20Thane%2C%20Maharashtra%20401107&t=m&z=14&output=embed&iwloc=near',
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/prop_angel/' },
    { label: 'Facebook', href: 'https://www.facebook.com/propangelproperty/' },
  ],
};

export const whatsapp = (text) =>
  `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const defaultEnquiry = 'Hi PropAngel Real Estate, I am interested in a property.';

export const stats = [
  { value: 15, suffix: '+', label: 'Years of expertise' },
  { value: 3000, suffix: '+', label: 'Broker network', format: true },
  { value: 100, suffix: '+', label: 'Happy clients' },
  { value: 100, suffix: '%', label: 'RERA compliant' },
];

export const services = [
  {
    title: 'Buy Property',
    text: 'Verified listings matched to your budget, location preference, and lifestyle goals.',
    photo: ['shree-ram-krishna-garden', 'living'],
  },
  {
    title: 'Sell Property',
    text: 'Smart pricing, qualified buyers, and faster closings with complete transaction support.',
    photo: ['sunteck-skypark', 'tower-close'],
  },
  {
    title: 'Rent Property',
    text: 'Curated rental options for families, working professionals, and investors.',
    photo: ['shree-ram-krishna-garden', 'bedroom'],
  },
  {
    title: 'Investment Guidance',
    text: 'Data-backed advice for high-growth corridors and long-term portfolio returns.',
    photo: ['prestige-garden-trails', 'aerial'],
  },
];

export const whyUs = [
  {
    title: 'Every Client is a Premium Client',
    text: 'Whether you’re a first-time buyer or a seasoned investor, you get the same personalised attention, deep market knowledge, and dedicated support that defines our standard of service.',
  },
  {
    title: '3000+ Broker Network Across Mumbai',
    text: 'Our reach means your property gets maximum exposure to verified buyers and sellers: faster closings, better prices, and zero wasted time.',
  },
  {
    title: 'RERA Registered & 100% Transparent',
    text: 'As RERA registered real estate agents, we operate with complete legal compliance and zero hidden costs. Your trust is our most valuable asset.',
  },
  {
    title: 'Affordable, World-Class Service',
    text: 'Premium real estate services shouldn’t cost a fortune. Our fee structure is fair, transparent, and always explained upfront. No surprises, ever.',
  },
];

export const servicesAtAGlance = [
  'Buy premium residential properties across Mumbai',
  'Explore commercial properties for business and investment',
  'Property resale and selling assistance',
  'Real estate investment advisory',
  'Access to exclusive pre-launch and new launch projects',
  'RERA-approved project consultation',
  'Home loan and documentation assistance',
  'Property portfolio planning and investment guidance',
  'Free property valuation for sellers',
  'End-to-end support from site visit to possession',
];

export const whyMumbai = [
  { title: 'Consistent Long-Term Appreciation', text: 'Property values in Mumbai have historically appreciated at 8–12% annually.' },
  { title: 'High Rental Yield Potential', text: 'Mumbai’s large migrant population and professional workforce create strong rental demand.' },
  { title: 'World-Class Infrastructure', text: 'Metro expansion, coastal road projects, and new township developments.' },
  { title: 'Government Backed Initiatives', text: 'From PMAY affordable housing schemes to stamp duty reductions, government incentives make buying property easier.' },
  { title: 'Cosmopolitan Lifestyle', text: 'Mumbai is India’s cultural and financial capital, offering a lifestyle that blends global standards.' },
  { title: 'Strong Employment Ecosystem', text: 'As India’s commercial hub, Mumbai attracts talent from across the country, sustaining property demand.' },
];

export const compare = [
  { title: 'Verified RERA Registration', text: `Many self-styled real estate brokers in Mumbai operate without proper registration. PropAngel’s MahaRERA number A51700042696 is published openly and verifiable on the MahaRERA portal at any time.` },
  { title: 'Real Network, Not Just a Website', text: 'A search for real estate agents near you often returns single-person operations with limited reach. Our 3000+ broker network means your property, or your search, gets far broader, faster coverage.' },
  { title: 'Founder-Level Accountability', text: 'With most real estate offices, you rarely speak to the person actually in charge. At PropAngel, founder Pardeep Madhyani stays personally involved in every major client engagement.' },
  { title: 'Full-Spectrum Service', text: 'Rather than handling only sales or only rentals, we cover buying, selling, renting, investment advisory, NRI services, legal documentation, and free valuation under one roof.' },
  { title: 'Transparent, Documented Pricing', text: 'Hidden brokerage fees are one of the most common complaints against real estate brokers in Mumbai. Every fee at PropAngel is disclosed in writing before you sign anything.' },
  { title: 'Genuine Local Coverage', text: 'Many firms claim citywide coverage but operate from a single location. We maintain active operations from Mira Road and Bhayandar through to Andheri, Thane, Navi Mumbai, and South Mumbai.' },
];

export const localities = ['Mira Road', 'Bhayandar', 'Andheri', 'Thane', 'Navi Mumbai', 'South Mumbai'];

const projectEnquiry = (name) => whatsapp(`Hi PropAngel, I am interested in ${name}. Please share more details.`);

/*
 * The earlier projects. We have no pictures of these buildings, so none is shown as if it were theirs:
 *   `panel`   two short facts, shown on a dark panel where a picture would be
 *   `related` pictures of the developer's newer project on the same land, always named as that project
 * To give one its own pictures, add it to media.json and set `related` to its own slug.
 */
const earlierProjects = [
  {
    slug: 'the-palace-gold',
    name: 'The Palace Gold',
    short: 'The Palace',
    type: 'Residential',
    location: 'WEH, Mira Road (E)',
    panel: ['2, 3 & 4 Bed', 'From ₹1.15 Cr*'],
    tagline: 'Homes above the skyline',
    facts: [
      ['Configuration', '2, 3 & 4 Bed Residences'],
      ['Starting price', '₹1.15 Cr*'],
      ['Location', 'WEH, Mira Road (E)'],
      ['Category', 'Luxury residences'],
    ],
    overview: [
      'PropAngel presents The Palace, a landmark residential tower that epitomizes grandeur, seamlessly blending intelligent space utilization, exquisite social infrastructure, and world-class amenities.',
      'Crafted for the discerning, every element elevates lifestyles with effortless luxury and sophistication. Experience a realm of opulence, where architectural brilliance meets unparalleled comfort, ensuring an unmatched living experience fit for royalty. Step into a world where every detail is designed to perfection, redefining urban elegance.',
    ],
    amenities: [],
    note: '*T&C apply.',
    enquire: projectEnquiry('The Palace Gold'),
    detail: true,
  },
  {
    slug: 'jp-connect',
    name: 'JP Connect',
    type: 'Commercial',
    location: 'Vinay Nagar, Mira Road East',
    panel: ['Office & retail', '295 – 436 sq. ft.'],
    tagline: 'Connect. Grow. Succeed.',
    facts: [
      ['Developer', 'JP Infra'],
      ['Typology', 'Office & retail spaces'],
      ['Carpet area', '295 – 436 sq. ft.'],
      ['Land parcel', '1.03 Acres'],
      ['Launch', 'January 2026'],
      ['Possession', 'December 2032'],
      ['Status', 'Under Construction'],
      ['MahaRERA', 'PC1330002502082'],
    ],
    overview: [
      'JP Connect Mira Road is a RERA-registered commercial development by JP Infra in Vinay Nagar, Mira Road East, offering office and retail spaces ranging from 295 to 436 sq. ft. carpet area. Located near JP North Barcelona, the project offers dedicated commercial spaces within an established residential catchment.',
      'Beyond individual office and retail spaces, JP Connect introduces a connected business ecosystem through the JP Connect Network. Eligible owners may access participating shared professional spaces, meeting rooms and shared offices across the network, subject to availability, prior booking and applicable terms.',
    ],
    amenities: ['Grand Lobby', 'CCTV', 'Elevator', 'Parking', 'Power Backup', 'Water Supply', 'Fire Safety', 'Business Centre', 'Café Zone', 'Indoor Games', 'Visitor Lounge', 'Conference Room'],
    highlights: [
      { title: 'Market opportunity', items: ['Rising demand for organised commercial spaces', 'Shift towards decentralised business hubs', 'Strong end-user relevance in a growing micro-market'] },
      { title: 'Value drivers', items: ['Early-mover advantage', 'Long-term appreciation potential', 'Stable rental demand prospects', 'Developed by a trusted brand'] },
    ],
    connectivity: [
      { title: 'Connectivity', items: ['Western Express Highway', 'Kashigaon Metro Station', 'NH 48 Highway', 'Ghodbunder Road', 'Mira Road Railway Station'] },
      { title: 'Retail & Entertainment', items: ['D-Mart', 'Thakur Mall', 'Rassaz Mall', 'Mexus Mall'] },
      { title: 'Educational Institutes', items: ['Podar International School', 'Vedant International High School', 'St. Xavier’s International School', 'N.L. Dalmia Inst. of Mgmt. Studies & Research', 'Holy Cross Convent School', 'Singapore International School'] },
      { title: 'Healthcare', items: ['Samartha Hospital', 'Bhaktivedanta Hospitals', 'Life Care Hospitals', 'Wockhardt Hospitals'] },
      { title: 'Hotels & Restaurants', items: ['GCC Hotel', 'Sai Palace Hotel', 'Delhi Darbar', 'The Boat Club'] },
    ],
    enquire: projectEnquiry('JP Connect'),
    detail: true,
  },
  {
    slug: 'kalpataru-srishti',
    name: 'Kalpataru Srishti',
    type: 'Residential',
    location: 'Poonam Garden, Mira Road East',
    related: {
      slug: 'srishti-namaah',
      title: 'New at Srishti: Srishti Namaah',
      text: 'These pictures show Srishti Namaah, Kalpataru’s new towers in the Srishti neighbourhood.',
      keys: ['pool', 'club', 'front', 'podium'],
    },
    tagline: 'Ready to move, set in 9.36 acres',
    facts: [
      ['Developer', 'Kalpataru Group'],
      ['Configuration', '1, 2 & 3 BHK'],
      ['Unit sizes', '394 – 878 sq. ft.'],
      ['Land area', '9.36 Acres'],
      ['Status', 'Ready to Move'],
      ['Community', 'Gated'],
    ],
    overview: [
      'Kalpataru Srishti is a ready-to-move residential project by Kalpataru Group in Mira Road East, offering 1, 2 and 3 BHK homes set across 9.36 acres. As per the area plan, units range from 394 to 878 sq. ft.',
      'Residents enjoy a gymnasium, power backup, children’s play area, swimming pool, squash court and 24×7 security within a gated community, with schools nearby.',
    ],
    amenities: ['Yoga / Meditation Area', 'Fountains', 'Children’s Play Area', 'Swimming Pool', 'Indoor Games', 'Landscape Garden', 'Entrance Lobby', 'Club House', 'Gym', 'Squash Court', 'Power Backup', '24×7 Security'],
    address: 'Srishti Complex, Mira Road East, Mira Bhayandar, Maharashtra',
    mapEmbed: 'https://maps.google.com/maps?q=Srishti%20Complex%2C%20Mira%20Road%20East%2C%20Mira%20Bhayandar%2C%20Maharashtra&t=m&z=15&output=embed&iwloc=near',
    enquire: projectEnquiry('Kalpataru Srishti'),
    detail: true,
  },
  {
    slug: 'jp-north-garden-city',
    name: 'JP North Garden City',
    type: 'Residential',
    location: 'Kashimira, Mira Road East',
    related: {
      slug: 'codename-endgame',
      title: 'The final chapter: Codename Endgame',
      text: 'These pictures show Codename Endgame, the closing phase of North Garden City.',
      keys: ['club', 'crown', 'evening', 'podium'],
    },
    tagline: 'Homes amid green environs',
    facts: [
      ['Configuration', '1, 2 & 3 BHK'],
      ['Clubhouses', '3'],
      ['Location', 'Vinay Nagar Rd, Kashimira'],
      ['Within the complex', 'School, hospital, multiplex & mall'],
    ],
    overview: [
      'Nestled amid the beautiful green environs of Mira Road, JP North Garden City brings you the perfect homes. Surrounded by multiple theme parks, the dazzling towers house 1, 2 & 3 BHK apartments.',
      'The project offers 3 exquisite clubhouses with relaxing swimming pools, a kids’ play area, a gym, a yoga space, a spa and a café. Female residents can enjoy the comfort of private swimming pools. The complex also houses a school, hospital, multiplex and a fabulous mall.',
    ],
    amenities: ['Club House', 'Library', 'Amphitheatre', 'Gym', 'Swimming Pool', 'Banquet Hall', 'Creche', 'Game Room', 'Mini Theatre', 'Spa', 'Yoga Space', 'Café'],
    address: 'Atria 3A, Vinay Nagar Rd, Kashimira, Mira Road East, Mira Bhayandar, Maharashtra 401107',
    mapEmbed: 'https://maps.google.com/maps?q=Atria%203A%2C%20Vinay%20Nagar%20Rd%2C%20Kashimira%2C%20Mira%20Road%20East%2C%20Mira%20Bhayandar%2C%20Maharashtra%20401107&t=m&z=15&output=embed&iwloc=near',
    enquire: projectEnquiry('JP North Garden City'),
    detail: true,
  },
  { slug: 'vihang', name: 'Vihang', location: 'Naya Nagar, Mira Road', panel: ['Vihang', 'Ask us for details'], enquire: projectEnquiry('Vihang, Naya Nagar') },
];

/** Everything on the site, newest first. `fresh` projects have official pictures, plans and brochures. */
export const projects = [
  ...newProjects.map((p) => ({ ...p, type: 'Residential', enquire: projectEnquiry(p.name), detail: true, fresh: true })),
  ...earlierProjects,
];

export const enquiryTypes = ['Buy a property', 'Sell a property', 'Rent a property', 'Investment guidance', 'Commercial space', 'Home loan & documentation', 'Free property valuation'];
