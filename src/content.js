export const routes = ['/', '/work', '/products', '/services', '/pricing', '/studio', '/contact'];

export const projects = [
  {
    slug: 'hikeit', name: 'HikeIt', kind: 'product', category: 'Products',
    type: 'Web platform', year: '2026', label: 'In beta',
    url: 'https://hikeit.app', domain: 'hikeit.app',
    title: 'Every trail and hiking club in Kosova, in one place.',
    summary: 'A hiking platform for Kosova: verified trails, club trips and mountain weather.',
    description: [
      'HikeIt is where hikers in Kosova find their next trail and the club to walk it with. Every trail has a verified route on a topographic map, its distance, climb and time, the best seasons, safety requirements and a live mountain forecast.',
      'Clubs run their side from one panel: members, trips, sign-ups and notifications, with route files and photos attached to each trip. The whole platform is in Albanian, built for the local hiking community first.',
    ],
    scope: ['Product & brand', 'Trail maps & GPX routes', 'Club & trip management', 'Weather & elevation data'],
    images: [
      { src: '/assets/work/hikeit/cover.webp', alt: 'HikeIt homepage with the headline Zbuloni. Ngjituni. Gjeni paqen. over a mountain ridge', width: 1425, height: 900 },
      { src: '/assets/work/hikeit/trail.webp', alt: 'HikeIt trail page for Bjeshket e Nemuna with a topographic map, trail stats and a weather forecast', width: 1425, height: 900 },
    ],
  },
  {
    slug: 'dltube', name: 'DLTube', kind: 'product', category: 'Products',
    type: 'Desktop app', year: '2026', label: 'Free for Windows & Linux',
    url: 'https://dltube.vercel.app', domain: 'dltube.vercel.app',
    title: 'YouTube to MP4 and MP3, on your own computer.',
    summary: 'A free desktop app that saves YouTube videos, exact sections and playlists as MP4 or MP3.',
    description: [
      'DLTube turns a YouTube link into an MP4 or MP3 on your own computer. Whole videos, exact sections or full playlists, with no account and no analytics.',
      'It started as a website with a server-side downloader. When YouTube began blocking downloads from cloud servers, we rebuilt it as a Tauri desktop app so every download runs on the user’s own connection. The website became its landing and download page.',
    ],
    scope: ['Product & brand', 'Tauri desktop app', 'Landing & download site', 'Release pipeline'],
    images: [
      { src: '/assets/work/dltube/cover.webp', alt: 'DLTube website with the headline Take the good stuff with you and a download button', width: 1425, height: 900 },
      { src: '/assets/work/dltube/detail.webp', alt: 'DLTube website section showing MP4, MP3 and clip formats as illustrated cards', width: 1425, height: 900 },
    ],
  },
  { slug: 'form-and-field', name: 'Form & Field', kind: 'concept', category: 'Concept studies', className: 'form-field', type: 'Website', year: '2026', label: 'Concept study', title: 'A considered home for a design practice.', summary: 'A website direction for an architecture and interiors studio.', description: ['A website direction exploring generous typography, tactile imagery and a clear path from discovery to inquiry.'], scope: ['Visual direction', 'Responsive website', 'Project discovery'] },
  { slug: 'signal', name: 'Signal', kind: 'concept', category: 'Concept studies', className: 'signal', type: 'SaaS interface', year: '2026', label: 'Concept study', title: 'Make room for the work that matters.', summary: 'A product interface for keeping projects, tasks and team activity in one workspace.', description: ['A product interface for keeping projects, tasks and team activity in one focused workspace.'], scope: ['Product design', 'Interface system', 'Workflow prototype'] },
  { slug: 'afterhours', name: 'Afterhours', kind: 'concept', category: 'Concept studies', className: 'afterhours', type: 'Motion & identity', year: '2026', label: 'Concept study', title: 'An identity that refuses to sit still.', summary: 'An identity and motion system built for social creative.', description: ['An identity and motion study combining bold typographic composition with a flexible system for social creative.'], scope: ['Graphic design', 'Motion direction', 'Social creative'] },
  { slug: 'relay', name: 'Relay', kind: 'concept', category: 'Concept studies', className: 'relay', type: 'AI system', year: '2026', label: 'Concept study', title: 'A clearer view of every conversation.', summary: 'An interface for call activity, summaries and human handoff in an AI calling workflow.', description: ['An interface exploring call activity, summaries and human handoff for an AI calling workflow.'], scope: ['System design', 'AI workflow concept', 'Human handoff'] },
];

export const serviceGroups = [
  { id: 'build', title: 'Websites & software', short: 'Build', description: 'Anything from a single landing page to the internal system your business runs on. We start from what the software has to do and design around that.', items: ['Landing pages', 'Business websites', 'Custom systems', 'SaaS development'], number: '01' },
  { id: 'design', title: 'Brand & content', short: 'Design', description: 'Logos, visual identity, and the social and motion content that uses them, so everything looks like it came from the same company.', items: ['Graphic design', 'Social media creative', 'Motion graphics', 'Visual identity'], number: '02' },
  { id: 'ai', title: 'AI & automation', short: 'Automate', description: 'AI calling agents, integrations and automations that connect to the tools you already use. A person stays in the loop wherever a mistake would be costly.', items: ['AI calling agents', 'AI integrations', 'Workflow automation', 'Internal tools'], number: '03' },
];

export const offers = [
  { id: 'landing', name: 'Landing page', model: 'Fixed project price', from: '€400', description: 'A single page with one job.', items: ['Design & development', 'Responsive layouts', 'Inquiry or conversion flow', 'Launch handover'], note: 'Content, integrations, and delivery schedule agreed before work begins.' },
  { id: 'website', name: 'Business website', model: 'Fixed project price', from: '€900', description: 'A full multi-page site for your business.', items: ['Multi-page website', 'Design direction', 'Content structure & CMS options', 'Responsive development & handover'], note: 'Page count, content responsibilities, hosting and maintenance scoped separately.' },
  { id: 'system', name: 'Software & AI', model: 'Scoped engagement', from: '€2,000', description: 'Custom software and AI built around your workflow.', items: ['Discovery & workflow mapping', 'Product or system design', 'Development & integrations', 'Testing & rollout plan'], note: 'AI usage, third-party subscriptions and ongoing operation quoted separately.' },
  { id: 'creative', name: 'Creative partnership', model: 'Monthly', from: '€300', per: '/ month', description: 'Ongoing design and motion for your brand.', items: ['Graphic design', 'Social media assets', 'Motion graphics', 'Agreed delivery & revision scope'], note: 'Deliverables and cadence defined together. Social management and ad spend are separate scope decisions.' },
];

export function resolveRoute(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (routes.includes(path)) return { page: path, project: null };
  const match = /^\/work\/([a-z0-9-]+)$/.exec(path);
  const project = match && projects.find(item => item.slug === match[1]);
  return project ? { page: '/project', project } : { page: '/404', project: null };
}

export function buildBrief(values) {
  const name = String(values.name || '').trim();
  const email = String(values.email || '').trim();
  const details = String(values.details || '').trim();
  if (!name || name.length > 120) throw new Error('Enter your name (up to 120 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('Enter a valid email address.');
  if (details.length < 20 || details.length > 5000) throw new Error('Describe your project in 20–5,000 characters.');
  const services = [...new Set((values.services || []).filter(service => serviceGroups.some(group => group.title === service)))];
  return `devstackedmagazine project brief\n\nName: ${name}\nEmail: ${email}\nCompany: ${String(values.company || '').trim().slice(0,160) || 'Not specified'}\nServices: ${services.join(', ') || 'Let’s discuss'}\nBudget: ${String(values.budget || '').slice(0,60) || 'Not sure yet'}\nTiming: ${String(values.timing || '').slice(0,120) || 'Flexible'}\n\nProject\n${details}\n`;
}
