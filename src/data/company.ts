export interface CompanyUnit {
  name: string;
  address: string;
}

export interface CompanyStat {
  id: string;
  value: number;
  suffix: string;
  label: string;
  sublabel: string;
  isYear?: boolean;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  metricTag: string;
}

export interface EngineeringStep {
  stepNumber: string;
  title: string;
  description: string;
  deliverables: string[];
}

export const COMPANY_INFO = {
  name: 'Innovista Automation',
  tagline: 'Intelligent Automation. Precision Engineering. Limitless Possibilities.',
  establishedYear: 2008,
  rebrandedYear: 2015,
  city: 'Kolhapur, Maharashtra, India',
  website: 'https://www.innovistaautomation.com/',
  email: 'innovistaa@gmail.com',
  phones: ['+91 9604609618', '+91 9604119618'],
  units: [
    {
      name: 'Registered Office / Unit 1',
      address:
        'Gat No: 595/3, Behind Kolhapur Axle Ltd., Near Hotel Jidda, MIDC, Shiroli, Kolhapur, Maharashtra – 416122',
    },
    {
      name: 'Manufacturing Unit 2',
      address: 'Plot No. E-84, MIDC, Shiroli, Kolhapur, Maharashtra – 416122',
    },
  ] as CompanyUnit[],
  social: {
    linkedin: 'https://www.linkedin.com/company/innovista-automation',
    website: 'https://www.innovistaautomation.com/',
  },
  about: {
    summary:
      'Founded in 2008 in Kolhapur and rebranded as Innovista Automation in 2015, the company embodies delivering an Innovative Vista (vision) to solve complex manufacturing challenges. From standalone Special Purpose Machines to fully integrated robotic cells, Innovista designs, manufactures, and commissions precision automation across Western Maharashtra and beyond.',
    vision:
      'To become the leading and most preferred supplier of automation systems in Western Maharashtra and beyond. We are committed to achieving and sustaining this vision by adhering to a robust Quality Management System, ensuring excellence in quality, delivery, and customer service.',
    mission:
      'At Innovista Automation, our mission is to empower industries with tailored automation solutions that seamlessly integrate into their processes, facilities, and budgets. We aim to enhance efficiency, reliability, and sustainability through advanced technologies. Guided by strong ethics, we take responsibility to remain trusted partners to our clients.',
  },
};

export const COMPANY_STATS: CompanyStat[] = [
  {
    id: 'established',
    value: 2008,
    suffix: '',
    label: 'Established',
    sublabel: 'Engineering heritage in Kolhapur MIDC',
    isYear: true,
  },
  {
    id: 'clients',
    value: 150,
    suffix: '+',
    label: 'Satisfied Clients',
    sublabel: 'Across automotive, foundry, food & pharma',
  },
  {
    id: 'team',
    value: 70,
    suffix: '+',
    label: 'Team Members',
    sublabel: 'Mechanical, controls & robotics engineers',
  },
  {
    id: 'projects',
    value: 1000,
    suffix: '+',
    label: 'Projects Completed',
    sublabel: 'Delivered from SPMs to turnkey lines',
  },
];

export const WHY_CHOOSE_ITEMS: WhyChooseItem[] = [
  {
    id: 'expertise',
    title: 'Engineering Expertise',
    description:
      'Multidiscipline mechanical, pneumatic, hydraulic, PLC/SCADA, and 6-axis robotics engineering built on industrial experience since 2008.',
    metricTag: '18+ YRS HERITAGE',
  },
  {
    id: 'customized',
    title: 'Customized Solutions',
    description:
      'Every system is engineered around your exact component geometry, cycle time targets, and shop-floor footprint rather than rigid off-the-shelf templates.',
    metricTag: 'TAILORED DESIGN',
  },
  {
    id: 'quality',
    title: 'Quality & Reliability',
    description:
      'Robust Quality Management System with Poka-Yoke verification, industrial-grade components, and rigorous pre-dispatch factory trials.',
    metricTag: 'QMS VERIFIED',
  },
  {
    id: 'manufacturing',
    title: 'In-house Manufacturing',
    description:
      'Two dedicated manufacturing facilities in Shiroli MIDC, Kolhapur equipped for fabrication, precision machining, assembly, and control panel wiring.',
    metricTag: '2 MIDC UNITS',
  },
  {
    id: 'team',
    title: 'Dedicated Project Team',
    description:
      'Over 70 skilled engineers, technicians, and project coordinators assigned from concept validation through on-site ramp-up.',
    metricTag: '70+ SPECIALISTS',
  },
  {
    id: 'support',
    title: 'End-to-end Support',
    description:
      'Complete lifecycle responsibility covering site survey, 3D CAD simulation, installation, operator training, and responsive after-sales service.',
    metricTag: 'TURNKEY LIFECYCLE',
  },
];

export const ENGINEERING_PROCESS: EngineeringStep[] = [
  {
    stepNumber: '01',
    title: 'Requirement Analysis',
    description:
      'On-site shop-floor audit, part drawings review, takt-time study, and feasibility mapping to lock technical and budget KPIs.',
    deliverables: ['Cycle Time Study', 'Layout Survey', 'Technical Proposal'],
  },
  {
    stepNumber: '02',
    title: 'Design & Engineering',
    description:
      '3D mechanical CAD modeling, robotic reach simulation, pneumatic/hydraulic schematics, and PLC/HMI architecture design.',
    deliverables: ['3D CAD & Simulation', 'Electrical Schematics', 'Design Sign-Off'],
  },
  {
    stepNumber: '03',
    title: 'In-house Manufacturing',
    description:
      'Precision machining, structural fabrication, control cabinet assembly, software programming, and dry/wet factory acceptance trials.',
    deliverables: ['Fabrication & Machining', 'PLC Programming', 'FAT Trials'],
  },
  {
    stepNumber: '04',
    title: 'Installation & Commissioning',
    description:
      'Seamless plant integration, safety validation, production run-off, operator training, and ongoing lifecycle technical support.',
    deliverables: ['Plant Integration', 'Production Run-Off', 'Operator Training'],
  },
];
