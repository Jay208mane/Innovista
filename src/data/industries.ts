export interface IndustryItem {
  id: string;
  name: string;
  image?: string;
  code: string;
  summary: string;
  solutionsDelivered: string[];
  impactFocus: string;
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: 'automotive',
    name: 'Automotive',
    code: 'IND-01',
    summary:
      'High-takt automation for OEMs and Tier-1/Tier-2 auto ancillaries producing engine blocks, gears, axles, housings, and chassis assemblies.',
    solutionsDelivered: [
      'CNC / VMC robotic machine tending cells',
      'Gear deburring, fettling & robotic welding',
      'Dry & wet leakage testing rigs with Poka-Yoke',
      'Rotary & high-pressure component washing machines',
    ],
    impactFocus: 'Consistent cycle times, gravimetric cleanliness, and zero-defect assembly.',
  },
  {
    id: 'food-processing',
    name: 'Food Processing',
    code: 'IND-02',
    summary:
      'Hygienic stainless-steel conveyors, automated panning systems, and turnkey plant setups designed for food safety and high throughput.',
    solutionsDelivered: [
      'Turnkey bakery plant setup & panning conveyors',
      'Khari and toast cutting & transfer conveyors',
      'Mineral water plant automation & cap cleaning machines',
      'SS 304 washdown sorting & packaging automation',
    ],
    impactFocus: 'Hygienic handling, uniform product sizing, and continuous shift uptime.',
  },
  {
    id: 'pharmaceuticals',
    name: 'Pharmaceuticals',
    code: 'IND-03',
    summary:
      'Clean-environment automation, precision container washing, and automated handling solutions compliant with strict sanitation standards.',
    solutionsDelivered: [
      'SS 316 ultrasonic cleaning & rinsing systems',
      'Automated bottle/cap cleaning & transfer lines',
      'High-speed sorting, check-weighing & packing cells',
      'Validation-ready PLC/HMI control panels',
    ],
    impactFocus: 'Contamination-free processing and repeatable audit-ready cycles.',
  },
  {
    id: 'foundry',
    name: 'Foundry',
    code: 'IND-04',
    summary:
      'Ruggedized robotics and heavy material handling built to withstand abrasive dust, heat, and heavy iron/aluminum castings.',
    solutionsDelivered: [
      'Robotic fettling, riser grinding & deburring cells',
      'KBK monorail & zero-gravity casting balancers',
      'Heavy-duty slat conveyors & bucket elevators',
      'Castings porosity wet/dry leak inspection rigs',
    ],
    impactFocus: 'Operator safety away from grinding hazards and higher fettling throughput.',
  },
  {
    id: 'chemicals',
    name: 'Chemicals',
    code: 'IND-05',
    summary:
      'Corrosion-resistant material conveying, automated drumming/handling, and process-controlled special purpose machinery.',
    solutionsDelivered: [
      'Salt conveyors, hopper elevators & bulk transfer',
      'Automated container filling & capping SPMs',
      'Sealed process automation & safety interlocks',
      'KBK overhead drum & tote handling systems',
    ],
    impactFocus: 'Safe containment, accurate dosing, and corrosion-resistant longevity.',
  },
  {
    id: 'general-manufacturing',
    name: 'General Manufacturing',
    code: 'IND-06',
    summary:
      'Flexible SPMs, ergonomic lifting systems, and modular conveyor networks tailored for precision engineering and industrial fabrication.',
    solutionsDelivered: [
      'Custom multi-station assembly & press-fit SPMs',
      'Cabinet washers & ultrasonic maintenance tanks',
      'KBK gantry cranes for workstation ergonomics',
      'End-of-line robotic packing & palletizing',
    ],
    impactFocus: 'Reduced manual fatigue, compact footprints, and fast ROI.',
  },
];
