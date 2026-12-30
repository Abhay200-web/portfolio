// All text on the page lives here. Edit this file to change content.

export type Row = {
  title: string
  subtitle: string
  period: string
  description: string
  skills: string[]
  image?: string
  href?: string
}

// Add projects here and the section appears on the page by itself.
// Example:
// {
//   title: 'Project name', subtitle: 'Your role', period: '2026',
//   description: 'What it does, in one or two sentences.',
//   skills: ['Django', 'React'], image: '/projects/name.webp', href: 'https://...',
// }
export const projects: Row[] = []

export type Product = {
  title: string
  description: string
  price: string
  image?: string
  href?: string // checkout link from your payment service
}

// Add products here and they appear on the /store page. While empty, it shows "coming soon".
// Example:
// {
//   title: 'Product name', description: 'What the buyer gets.', price: '₹499',
//   image: '/store/name.webp', href: 'https://...',
// }
export const products: Product[] = []

export const experience: Row[] = [
  {
    title: 'C Design',
    subtitle: 'Jr. Full-Stack Developer',
    period: '2026 to present',
    description:
      'Developing web applications and digital platforms with a focus on Python full-stack development, frontend interfaces and scalable product functionality.',
    skills: ['Python', 'Full-stack development', 'Frontend interfaces', 'Web applications', 'Scalable architecture'],
  },
  {
    title: 'One Team Solutions',
    subtitle: 'Python Full-Stack Developer',
    period: '2025',
    description:
      'Worked on full-stack web development using Python, Django, React and database technologies, contributing to application development across frontend and backend systems.',
    skills: ['Python', 'Django', 'React', 'Databases', 'Full-stack web development'],
  },
  {
    title: 'IronHub Infotech',
    subtitle: 'UI/UX Design Intern',
    period: '2024',
    description:
      'Worked on user interface and user experience design, creating layouts, wireframes and interface concepts focused on usability and visual consistency.',
    skills: ['UI/UX design', 'Wireframing', 'Layout design', 'Interface concepts', 'Usability'],
  },
]

export const services = [
  {
    title: 'Full-stack development',
    description:
      'Building complete web applications across frontend, backend, APIs, databases, authentication, and deployment.',
  },
  {
    title: 'UI/UX design',
    description:
      'Designing intuitive interfaces and user experiences that balance visual quality, usability, responsiveness, and functionality.',
  },
  {
    title: 'AI integration and agents',
    description:
      'Integrating AI into digital products and building AI-powered workflows and agents that automate tasks, process information, and work with other applications.',
  },
  {
    title: 'Digital products',
    description:
      'Turning ideas into functional digital products, from defining the user experience and designing the interface to developing and delivering the final application.',
  },
  {
    title: 'WordPress',
    description:
      'Building, customizing, and maintaining WordPress websites with a focus on performance, usability, content management, and ongoing updates.',
  },
  {
    title: 'Digital marketing',
    description:
      'Helping digital products and businesses build a stronger online presence through website optimization, content strategy, and SEO fundamentals.',
  },
]

export const coreSkills = [
  'Python', 'Django', 'React', 'PostgreSQL', 'Django REST Framework', 'FastAPI',
  'JavaScript', 'MySQL', 'Three.js', 'Tailwind CSS', 'Docker', 'Figma',
]

export const allSkills = [
  {
    group: 'Development',
    items: [
      'Python', 'Django', 'Django REST Framework', 'FastAPI', 'Uvicorn', 'Ollama Python SDK', 'Qwen 2.5 VL 3B',
      'Trimesh', 'NumPy', 'Pandas', 'OpenPyXL', 'Tkinter', 'PyRender', 'PyOpenGL', 'Matplotlib', 'Pillow', 'React',
      'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Three.js', 'REST APIs', 'MySQL', 'PostgreSQL', 'Boto3', 'Powerbase',
    ],
  },
  {
    group: 'Design',
    items: ['UI/UX Design', 'Figma', 'Wireframing', 'Prototyping', 'Responsive Design', 'Design Systems'],
  },
  {
    group: 'Tools',
    items: [
      'Cursor IDE', 'Antigravity IDE', 'Claude Code', 'Claude Design', 'Stripe', 'PayPal', 'Razorpay', 'Cloudflare',
      'Cloudflare D1', 'Docker', 'Render', 'AWS', 'S3', 'R2', 'MCP', 'Git', 'GitHub', 'WordPress', 'Postman', 'VS Code',
    ],
  },
]

export const email = 'maabhay688@gmail.com'

export const links = [
  { label: 'WhatsApp', href: 'https://wa.me/918848633024' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/abhay-ma-506a7b224' },
  { label: 'GitHub', href: 'https://github.com/Abhay200-web' },
  { label: 'Instagram', href: 'https://www.instagram.com/ab.ha.y1/' },
]
