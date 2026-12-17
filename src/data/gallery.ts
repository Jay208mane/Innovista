export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  caption: string;
  unitTag: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: '6-Axis Robotic CNC Tending Cell',
    category: 'Robotic Automation',
    image: '/images/robotic-automation.jpg',
    caption: 'Integrated robotic machine tending cell with dual pneumatic grippers and perimeter safety interlocks.',
    unitTag: 'UNIT-01 // ROBOTICS',
  },
  {
    id: 'gal-2',
    title: 'Hero Smart Manufacturing Cell',
    category: 'Robotic Automation',
    image: '/images/hero-robot-cell.avif',
    caption: 'Robotic handling cell photographed at Innovista Automation.',
    unitTag: 'CELL // SHOWCASE',
  },
  {
    id: 'gal-3',
    title: 'Multi-Stage Ultrasonic Washing System',
    category: 'Industrial Washing Machines',
    image: '/images/industrial-washing.jpg',
    caption: 'SS 304 enclosed ultrasonic and high-pressure aqueous washer with closed-loop filtration.',
    unitTag: 'WASH // SS304',
  },
  {
    id: 'gal-4',
    title: 'Automated Pneumatic Leak Testing Rig',
    category: 'Leakage Testing Rigs',
    image: '/images/leakage-testing.jpg',
    caption: 'High-precision dry pressure-decay test station with pneumatic clamping and Poka-Yoke verification.',
    unitTag: 'TEST // POKA-YOKE',
  },
  {
    id: 'gal-5',
    title: 'Modular Belt & Slat Conveyor Line',
    category: 'Conveyor & Handling Systems',
    image: '/images/conveyor-systems.jpg',
    caption: 'Synchronized multi-zone transfer conveyor system engineered for smooth inter-machine flow.',
    unitTag: 'FLOW // CONVEYORS',
  },
  {
    id: 'gal-6',
    title: 'Overhead KBK Monorail & Gantry Hoist',
    category: 'KBK Monorail Gantry Systems',
    image: '/images/kbk-monorail.jpg',
    caption: 'Ergonomic overhead bridge crane and monorail track supporting effortless heavy-load manipulation.',
    unitTag: 'LIFT // KBK GANTRY',
  },
  {
    id: 'gal-7',
    title: 'Crankcase Dowel & Bearing Cap Pressing Machine',
    category: 'Customized Industrial Automation',
    image: '/images/custom-spm.jpg',
    caption: 'Purpose-built press machine for crankcase dowel and bearing-cap assembly.',
    unitTag: 'SPM // TURNKEY',
  },
];
