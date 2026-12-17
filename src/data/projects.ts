export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  categorySlug: string;
  industry: string;
  image: string;
  imageUrls?: string[];
  summary: string;
  engineeringHighlights: string[];
  deliverables: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-cnc-auto-loader',
    title: 'Dual-CNC Robotic Auto-Loading Cell',
    category: 'Robotic Automation',
    categorySlug: 'robotic-automation',
    industry: 'Automotive',
    image: '/images/robotic-automation.jpg',
    summary:
      '6-axis robotic tending cell feeding two CNC turning centers simultaneously with automated in-feed indexing, air-blast chuck cleaning, and Poka-Yoke orientation verification.',
    engineeringHighlights: [
      'Dual-gripper EOAT minimizing spindle wait during part swap',
      'Interlocked machine auto-doors with safety area scanners',
      'In-line OK/NG inspection chute and batch buffer conveyor',
    ],
    deliverables: ['6-Axis Robot Integration', 'Dual Gripper Tooling', 'Safety Fencing & PLC'],
  },
  {
    id: 'proj-ultrasonic-washer',
    title: 'Multi-Stage Ultrasonic & High-Pressure Component Washer',
    category: 'Industrial Washing Machines',
    categorySlug: 'industrial-washing-machines',
    industry: 'Automotive',
    image: '/images/industrial-washing.jpg',
    summary:
      'Automated stainless-steel multi-stage washing machine combining high-pressure chip flushing, ultrasonic cavitation, rust-preventive rinsing, and hot-air drying.',
    engineeringHighlights: [
      'SS 304 insulated tanks with closed-loop bag & magnetic filtration',
      'Automated basket indexing transfer across 4 process stages',
      'Oil skimmer and mist extraction for clean shop-floor air',
    ],
    deliverables: ['Multi-Tank SS Washer', 'Ultrasonic Generators', 'Hot-Air Drying Tunnel'],
  },
  {
    id: 'proj-leak-testing-rig',
    title: 'Automated Dry & Wet Casting Leakage Testing Rig',
    category: 'Leakage Testing Rigs',
    categorySlug: 'leakage-testing-rigs',
    industry: 'Foundry',
    image: '/images/leakage-testing.jpg',
    summary:
      'Dual-mode pneumatic pressure-decay and illuminated wet-dunk verification rig engineered for cast housings with automatic clamping and locked NG segregation.',
    engineeringHighlights: [
      'Zero-distortion pneumatic bore sealing actuators',
      'Automated fill-stabilize-test sequence with HMI diagnostics',
      'Poka-Yoke pass-part stamping and locked reject chute',
    ],
    deliverables: ['Pneumatic Fixture', 'Differential Leak Panel', 'Poka-Yoke Lockout'],
  },
  {
    id: 'proj-bakery-panning-conveyor',
    title: 'Turnkey Bakery Panning & Cutting Conveyor Line',
    category: 'Conveyor & Handling Systems',
    categorySlug: 'conveyor-handling-systems',
    industry: 'Food Processing',
    image: '/images/conveyor-systems.jpg',
    summary:
      'Complete food-grade stainless-steel conveyor architecture integrating automated khari/toast cutting synchronization, panning transfer, and cooling flow.',
    engineeringHighlights: [
      'Food-grade PU belts and tool-less quick-release cleaning design',
      'VFD-synchronized multi-zone speed matching',
      'Integrated safety guards and washdown-rated motors',
    ],
    deliverables: ['Food-Grade Conveyors', 'Cutting Line Sync', 'Central Control Panel'],
  },
  {
    id: 'proj-kbk-gantry-cell',
    title: 'KBK Monorail & Zero-Gravity Die Handling System',
    category: 'KBK Monorail Gantry Systems',
    categorySlug: 'kbk-monorail-gantry-systems',
    industry: 'General Manufacturing',
    image: '/images/kbk-monorail.jpg',
    summary:
      'Overhead XY KBK bridge gantry paired with a pneumatic zero-gravity balancer enabling single-operator precision loading of heavy castings and tooling.',
    engineeringHighlights: [
      'Low-friction enclosed steel track across multi-machine bay',
      'Float-mode pneumatic balancer with fail-safe grip interlock',
      'Free-standing portal structure requiring zero roof modification',
    ],
    deliverables: ['KBK Bridge Tracks', 'Portal Columns', 'Custom Load Manipulator'],
  },
  {
    id: 'proj-turnkey-spm-assembly',
    title: 'Crankcase Dowel & Bearing Cap Pressing Machine',
    category: 'Customized Industrial Automation',
    categorySlug: 'customized-industrial-automation',
    industry: 'Automotive',
    image: '/images/custom-spm.jpg',
    summary:
      'Purpose-built press machine for crankcase dowel and bearing-cap assembly, photographed at Innovista Automation.',
    engineeringHighlights: [
      'Dedicated crankcase dowel and bearing-cap pressing station',
      'Custom machine photographed at Innovista Automation',
    ],
    deliverables: ['Crankcase Pressing Machine', 'Custom Automation'],
  },
];
