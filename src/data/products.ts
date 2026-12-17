export interface SubProduct {
  id: string;
  name: string;
  summary: string;
  highlights: string[];
}

export interface ProductCategory {
  id: string;
  order: number;
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  image: string;
  brochureUrl?: string;
  accentCode: string;
  keySpecs: { label: string; value: string }[];
  applications: string[];
  subProducts: SubProduct[];
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'robotic-automation',
    order: 1,
    slug: 'robotic-automation',
    title: 'Robotic Automation',
    shortTitle: 'Robotic Automation',
    tagline: 'High-speed articulated & gantry cells for continuous smart manufacturing',
    description:
      'Turnkey 6-axis and gantry robotic cells engineered for CNC/VMC tending, welding, deburring, washing, and high-throughput material handling.',
    image: '/images/robotic-automation.jpg',
    accentCode: 'CELL-01 // ROBOTICS',
    keySpecs: [
      { label: 'Architecture', value: '6-Axis / Linear Gantry' },
      { label: 'Safety Standard', value: 'Light Curtains & Safety PLC' },
      { label: 'Control Integration', value: 'Profinet / EtherCAT / I/O Handshake' },
      { label: 'Operation Mode', value: '24/7 Continuous Duty' },
    ],
    applications: [
      'Automotive castings & machined shafts',
      'High-repeatability MIG/TIG welding cells',
      'Automated palletizing and case packing',
    ],
    subProducts: [
      {
        id: 'cnc-vmc-auto-loading',
        name: 'CNC / VMC Auto Loading',
        summary:
          'Automated dual-gripper robotic tending systems synchronized with CNC lathes and vertical machining centers to eliminate idle spindle time.',
        highlights: [
          'Dual-jaw pneumatic or servo grippers for rapid load/unload swap',
          'In-feed / out-feed indexing conveyors with part orientation poka-yoke',
          'Seamless machine door & chuck interlock integration',
        ],
      },
      {
        id: 'gantry-track-robots',
        name: 'Gantry / Track Robots',
        summary:
          'Linear overhead gantry and 7th-axis floor-track robotic cells capable of servicing multi-machine lines and long-span transfer zones.',
        highlights: [
          'High-rigidity precision rack-and-pinion linear axes',
          'Multi-machine tending across extended shop-floor spans',
          'Minimal floor footprint with elevated cable management',
        ],
      },
      {
        id: 'robotic-welding',
        name: 'Robotic Welding',
        summary:
          'Enclosed robotic MIG/MAG and TIG welding cells with rotary indexing positioners for consistent weld penetration and zero spatter defects.',
        highlights: [
          'Dual-station H-frame or headstock-tailstock positioners',
          'Fume extraction hood and arc-glare safety shielding',
          'Torch cleaning & wire-cut peripheral stations',
        ],
      },
      {
        id: 'deburring-fettling',
        name: 'Deburring & Fettling',
        summary:
          'Force-controlled robotic deburring, chamfering, and foundry fettling cells for cast iron, aluminum, and forged components.',
        highlights: [
          'Compliant spindle tooling compensating for casting tolerances',
          'Heavy-duty dust extraction and enclosed acoustic guarding',
          'Consistent edge finish replacing hazardous manual grinding',
        ],
      },
      {
        id: 'robotic-packing-handling',
        name: 'Robotic Packing & Material Handling',
        summary:
          'High-speed pick-and-place, piston handling, carton packing, and layer palletizing systems for automotive, food, and FMCG lines.',
        highlights: [
          'Custom vacuum, magnetic, or multi-finger end-of-arm tooling',
          'Vision or sensor-guided part picking and tray indexing',
          'Quick-change recipes for multi-SKU production lines',
        ],
      },
      {
        id: 'robotic-washing',
        name: 'Robotic Washing',
        summary:
          'Articulated robots inside sealed stainless-steel wash chambers manipulating complex castings under targeted high-pressure jets.',
        highlights: [
          'IP67-rated wrist & protective robot dress pack',
          'Targeted internal gallery and blind-hole flushing',
          'Integrated air-knife blow-off and vacuum drying',
        ],
      },
    ],
  },
  {
    id: 'industrial-washing-machines',
    order: 2,
    slug: 'industrial-washing-machines',
    title: 'Industrial Washing Machines',
    shortTitle: 'Industrial Washers',
    tagline: 'Precision degreasing, ultrasonic cleaning & chip-removal systems',
    description:
      'Stainless-steel aqueous, ultrasonic, rotary basket, cabinet, and robotic component washers built to achieve strict gravimetric cleanliness.',
    image: '/images/industrial-washing.jpg',
    accentCode: 'WASH-02 // CLEANING',
    keySpecs: [
      { label: 'Construction', value: 'SS 304 / SS 316 Wetted Parts' },
      { label: 'Filtration', value: 'Multi-Stage Bag & Magnetic' },
      { label: 'Heating', value: 'Thermostatic Electric / Steam' },
      { label: 'Drying', value: 'Hot Air Knife & Vacuum Options' },
    ],
    applications: [
      'Precision CNC machined engine & transmission parts',
      'Pharmaceutical & food-grade container sanitation',
      'Batch and inline component degreasing',
    ],
    subProducts: [
      {
        id: 'ultrasonic-washing-machines',
        name: 'Ultrasonic Washing Machines',
        summary:
          'Multi-tank ultrasonic cavitation systems that dislodge sub-micron oils, lapping paste, and blind-hole contaminants without surface abrasion.',
        highlights: [
          'Industrial submersible ultrasonic transducers with sweep frequency',
          'Automated multi-stage wash, rinse, passivation & hot-air dry',
          'Oil skimmer and fine-micron closed-loop filtration',
        ],
      },
      {
        id: 'high-pressure-washing-machines',
        name: 'High Pressure Washing Machines',
        summary:
          'Targeted high-pressure jet washing chambers engineered to strip stubborn machining chips, burrs, and heavy cutting fluids.',
        highlights: [
          'High-pressure multi-nozzle manifold tailored to part galleries',
          'Oscillating or indexing fixture drives for 360-degree coverage',
          'Integrated chip basket and coolant recovery tank',
        ],
      },
      {
        id: 'robotic-washing-systems',
        name: 'Robotic Washing Systems',
        summary:
          'Robot-manipulated high-pressure cleaning cells that orient complex geometries directly across fixed high-velocity nozzles.',
        highlights: [
          'Programmed wash trajectories per component SKU',
          'Rapid cycle changeover via HMI recipe selection',
          'Mist collector and vapor recovery enclosure',
        ],
      },
      {
        id: 'standard-rotary-basket-washers',
        name: 'Standard Rotary Basket Washers',
        summary:
          'Compact front-loading or top-loading rotary basket washers for reliable batch cleaning of fasteners, housings, and turned parts.',
        highlights: [
          'Motorized rotating stainless basket with upper/lower/side jets',
          'Insulated heated sump with automatic low-level cut-off',
          'Small shop-floor footprint for cell-side installation',
        ],
      },
      {
        id: 'cabinet-washers',
        name: 'Cabinet Washers',
        summary:
          'Single-piece and fixture-indexed cabinet washers designed for direct inline placement next to CNC/VMC machines.',
        highlights: [
          'Pneumatic vertical sliding door with safety interlock',
          'Wash + compressed air blow-off + hot air drying in one chamber',
          'Ergonomic operator load height or conveyor interface',
        ],
      },
    ],
  },
  {
    id: 'leakage-testing-rigs',
    order: 3,
    slug: 'leakage-testing-rigs',
    title: 'Leakage Testing Rigs',
    shortTitle: 'Leakage Testing Rigs',
    tagline: 'Zero-defect pneumatic dry, wet & automated leak inspection',
    description:
      'Precision sealing fixtures and pressure-decay / underwater leak testing systems with Poka-Yoke pass-fail verification and traceability.',
    image: '/images/leakage-testing.jpg',
    accentCode: 'TEST-03 // QUALITY',
    keySpecs: [
      { label: 'Test Methods', value: 'Pressure Decay / Mass Flow / Wet Dip' },
      { label: 'Clamping', value: 'Pneumatic / Hydraulic Auto-Seal' },
      { label: 'Poka-Yoke', value: 'Pass/Fail Part Marking & Chute' },
      { label: 'Data Logging', value: 'PLC / Barcode / Traceability Ready' },
    ],
    applications: [
      'Cylinder heads, crankcases & transmission housings',
      'Valves, manifolds, radiators & fuel rails',
      'Sealed enclosures and pressure vessels',
    ],
    subProducts: [
      {
        id: 'dry-leakage-testing',
        name: 'Dry Leakage Testing',
        summary:
          'High-sensitivity differential pressure-decay and mass-flow leak test rigs delivering rapid, dry, operator-independent validation.',
        highlights: [
          'Zero-distortion pneumatic sealing pads and bore plugs',
          'Automated fill, stabilize, test, and exhaust sequencing',
          'Eliminates post-test part drying steps',
        ],
      },
      {
        id: 'wet-leakage-testing',
        name: 'Wet Leakage Testing',
        summary:
          'Illuminated stainless-steel dunk-tank testing stations allowing rapid visual pinpointing of porosity and casting micro-leaks.',
        highlights: [
          'Pneumatic elevator dunking cradle with anti-splash guarding',
          'Submerged LED task lighting and clear viewing panel',
          'Automatic part clamping and pressurized cavity feed',
        ],
      },
      {
        id: 'automated-leakage-testing-systems',
        name: 'Automated Leakage Testing Systems',
        summary:
          'Fully integrated inline leak-test cells featuring auto-loading, barcode scanning, dot-peen marking, and automatic OK/NG segregation.',
        highlights: [
          'NG bin lock-out Poka-Yoke preventing defective dispatch',
          'Real-time pass/fail trend display on industrial HMI',
          'Traceability export ready for plant MES/ERP systems',
        ],
      },
    ],
  },
  {
    id: 'conveyor-handling-systems',
    order: 4,
    slug: 'conveyor-handling-systems',
    title: 'Conveyor & Handling Systems',
    shortTitle: 'Conveyors & Handling',
    tagline: 'Modular flow infrastructure connecting machines, lines & plants',
    description:
      'Heavy-duty belt, slat, roller, bucket, and custom transfer conveyors engineered for automotive lines, foundries, food processing, and packaging.',
    image: '/images/conveyor-systems.jpg',
    accentCode: 'FLOW-04 // CONVEYORS',
    keySpecs: [
      { label: 'Frame Material', value: 'MS Powder Coated / SS 304 / Extruded Al' },
      { label: 'Drive System', value: 'VFD Synchronized Geared Motors' },
      { label: 'Conveyor Types', value: 'Belt, Slat, Roller, Bucket, Hopper' },
      { label: 'Controls', value: 'Zone Accumulation & Sensor Interlocks' },
    ],
    applications: [
      'Assembly line indexing & component transfer',
      'Bakery panning, khari/toast cutting & mineral water lines',
      'Foundry sand, salt & heavy pallet handling',
    ],
    subProducts: [
      {
        id: 'industrial-conveyors',
        name: 'Industrial Conveyors',
        summary:
          'Belt, flat-top slat, gravity roller, powered roller, bucket elevator, and salt/hopper conveyors built for continuous industrial duty.',
        highlights: [
          'Food-grade PU/modular belts or heavy steel slat chains',
          'Adjustable side guides and quick-tension tracking',
          'Washdown stainless designs for food and pharma zones',
        ],
      },
      {
        id: 'material-handling-systems',
        name: 'Material Handling Systems',
        summary:
          'Integrated elevators, tilters, turntables, and ergonomic transfer units streamlining raw-to-finished material flow across bays.',
        highlights: [
          'Heavy-load pallet conveyors and hydraulic scissor lifts',
          'Zero-pressure accumulation zones preventing part collision',
          'Seamless interface with robotic cells and workstations',
        ],
      },
      {
        id: 'automated-transfer-systems',
        name: 'Automated Transfer Systems',
        summary:
          'Precision palletized and walking-beam transfer lines synchronizing multi-station machining, assembly, and testing operations.',
        highlights: [
          'RFID/sensor-tracked workpiece pallets with locating pins',
          'Servo-driven shuttles and pneumatic diverter gates',
          'Balanced line buffering to maximize OEE',
        ],
      },
      {
        id: 'custom-conveyor-solutions',
        name: 'Custom Conveyor Solutions',
        summary:
          'Application-specific conveyor lines including bakery panning conveyors, cutting-line conveyors, and multi-tier cooling tunnels.',
        highlights: [
          'Engineered around exact building columns and floor constraints',
          'Integrated metal detection, check-weigher, or vision mounts',
          'Modular bolt-together sections for easy future expansion',
        ],
      },
    ],
  },
  {
    id: 'kbk-monorail-gantry-systems',
    order: 5,
    slug: 'kbk-monorail-gantry-systems',
    title: 'KBK Monorail Gantry Systems',
    shortTitle: 'KBK & Gantry Systems',
    tagline: 'Ergonomic overhead rail & zero-gravity lifting infrastructure',
    description:
      'Modular KBK monorail tracks, double-girder bridge cranes, and jib/gantry handling systems enabling effortless overhead load transfer.',
    image: '/images/kbk-monorail.jpg',
    accentCode: 'LIFT-05 // KBK GANTRY',
    keySpecs: [
      { label: 'Track Profile', value: 'Modular Cold-Rolled Enclosed Rail' },
      { label: 'Ergonomics', value: 'Low-Friction Trolleys & Balancers' },
      { label: 'Coverage', value: 'Linear Monorail / XY Area Bridge' },
      { label: 'Safety', value: 'End Stops, Overload & Anti-Drop' },
    ],
    applications: [
      'Machine-tool loading of heavy castings & dies',
      'Assembly line sub-assembly positioning',
      'Foundry & heavy engineering bay logistics',
    ],
    subProducts: [
      {
        id: 'kbk-monorail-systems',
        name: 'KBK Monorail Systems',
        summary:
          'Smooth-gliding enclosed overhead monorail tracks with curved sections, switches, and articulated trolleys for point-to-point transport.',
        highlights: [
          'Minimum push/pull effort even under high payload',
          'Flexible ceiling-hung or free-standing portal support columns',
          'Quiet operation with enclosed dust-resistant track profile',
        ],
      },
      {
        id: 'gantry-material-handling',
        name: 'Gantry Material Handling',
        summary:
          'Overhead XY bridge cranes and floor-mounted gantry structures providing full-bay coverage above congested shop floors.',
        highlights: [
          'Single or double girder spans matched to workstation pitch',
          'Manual push or motorized cross-travel & long-travel drives',
          'Integrated festooned power & pneumatic air supply',
        ],
      },
      {
        id: 'modular-lifting-solutions',
        name: 'Modular Lifting Solutions',
        summary:
          'Zero-gravity pneumatic balancers, electric chain hoists, and custom ergonomic manipulators tailored to operator safety.',
        highlights: [
          'Weightless float mode for precision alignment into fixtures',
          'Vacuum, mechanical jaw, or magnetic load-specific grippers',
          'Fail-safe grip interlocks preventing accidental load release',
        ],
      },
    ],
  },
  {
    id: 'customized-industrial-automation',
    order: 6,
    slug: 'customized-industrial-automation',
    title: 'Customized Industrial Automation',
    shortTitle: 'Custom Automation',
    tagline: 'Bespoke Special Purpose Machines (SPMs) & turnkey plant integration',
    description:
      'From standalone Special Purpose Machines to complete turnkey bakery, mineral water, and automotive assembly lines built from the ground up.',
    image: '/images/custom-spm.jpg',
    accentCode: 'SPM-06 // TURNKEY',
    keySpecs: [
      { label: 'Scope', value: 'Concept to Commissioning Turnkey' },
      { label: 'Controls', value: 'PLC, Servo Motion, SCADA & Poka-Yoke' },
      { label: 'Verification', value: '3D CAD Simulation & FAT Trials' },
      { label: 'Flexibility', value: 'Multi-Model Tooling & Recipes' },
    ],
    applications: [
      'Multi-station assembly & press-fit SPMs',
      'Turnkey food, bakery & mineral water plant setups',
      'Legacy line retrofits & Poka-Yoke automation',
    ],
    subProducts: [
      {
        id: 'turnkey-automation-projects',
        name: 'Turnkey Automation Projects',
        summary:
          'End-to-end plant automation packages combining mechanical lines, robotics, conveying, utilities, and central SCADA supervision.',
        highlights: [
          'Single-point accountability from layout to production ramp-up',
          'Integrated safety fencing, interlocks, and panel distribution',
          'Complete documentation, spare lists, and operator training',
        ],
      },
      {
        id: 'custom-machine-development',
        name: 'Custom Machine Development',
        summary:
          'Special Purpose Machines (SPMs) engineered for drilling, tapping, pressing, riveting, crimping, and multi-station rotary indexing.',
        highlights: [
          'High-rigidity weldments stress-relieved and CNC machined',
          'Servo press & LVDT/load-cell force-displacement monitoring',
          'Poka-Yoke sensor checks at every critical assembly station',
        ],
      },
      {
        id: 'process-automation',
        name: 'Process Automation',
        summary:
          'Automated batching, dosing, cap cleaning, thermal control, and continuous line synchronization for process manufacturing.',
        highlights: [
          'Recipe-driven PLC/HMI control panels with alarm diagnostics',
          'Flow, temperature, level, and pressure closed-loop regulation',
          'Reduced operator dependency and batch-to-batch variance',
        ],
      },
      {
        id: 'industrial-integration',
        name: 'Industrial Integration',
        summary:
          'Retrofit automation bridging existing CNCs, ovens, presses, and packaging machines into unified smart manufacturing cells.',
        highlights: [
          'Cross-vendor PLC communication & safety relay integration',
          'Minimal downtime cutover planning for live factories',
          'OEE, cycle-count, and fault-history telemetry readiness',
        ],
      },
    ],
  },
];

export function getProductCategoryBySlug(slug: string): ProductCategory | undefined {
  return PRODUCT_CATEGORIES.find((cat) => cat.slug === slug);
}
