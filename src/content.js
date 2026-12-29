// Everything you are likely to edit lives here.
export const name = ['YIJIN', 'YANG'] // drawn in points; two lines on phones

export const hero = 'Full stack developer in Ontario, Canada.'

// To add your CV, save it as public/cv.pdf. The button turns on by itself.
export const cvFile = 'cv.pdf'

export const contact = [
  { label: 'yyangyijin@gmail.com', url: 'mailto:yyangyijin@gmail.com' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/alyx-yang-yyjpro/' },
  { label: 'GitHub', url: 'https://github.com/Yang-Yijin' },
]

// One section per shape, in this order: chair, helix, robot arm, galaxy.
export const sections = [
  {
    id: 'about',
    title: 'It started with points',
    body: 'My bachelor’s thesis added attention to neural networks that recognize objects from 3D point clouds. Objects like this chair, described by nothing but dots in space.',
  },
  {
    id: 'education',
    title: 'Education',
    items: [
      {
        what: 'Master of Engineering, Systems and Technology',
        where: 'McMaster University, Hamilton',
        when: 'Sep 2024 – Dec 2026',
        body: 'Graduate project: detecting cancer from liquid biopsy samples with machine learning.',
      },
      {
        what: 'Bachelor of Engineering, Computer Science and Technology',
        where: 'China University of Petroleum, Beijing',
        when: 'Aug 2019 – Jun 2024',
      },
    ],
  },
  {
    id: 'experience',
    title: 'Experience',
    items: [
      {
        what: 'Software Developer Co-op',
        where: 'Lincoln Electric, Hamilton',
        when: 'Jan 2026 – Present',
        body: 'Operator software for robotic cutting systems, from back-end services to the interface. C#, .NET, Blazor, Three.js.',
      },
      {
        what: 'Technology Delivery Team Intern',
        where: 'Tencent Cloud, Beijing',
        when: 'Jul 2023 – Oct 2023',
        body: 'Made Python services over 50% faster through SQL tuning and asynchronous execution.',
      },
    ],
  },
  { id: 'contact', title: 'Get in touch', body: 'Email is the easiest way to reach me.' },
]
