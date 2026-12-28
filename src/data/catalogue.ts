import {
  Activity,
  Award,
  Blocks,
  CircleDot,
  Clock,
  Cog,
  Crosshair,
  Droplet,
  Gauge,
  Gem,
  Hammer,
  Handshake,
  Infinity as InfinityIcon,
  Layers,
  MoveHorizontal,
  PencilRuler,
  Puzzle,
  Ruler,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Syringe,
  Target,
  Thermometer,
  TrendingUp,
  Truck,
  VolumeX,
  Weight,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

/*
 * Product portfolio of Sarga Bharath Industries, from the company brochure (December 2026). Details of the NBC range
 * from NBC's own Product Range Book are in nbc.ts and the nbc-*.ts files.
 *
 * Taglines, introductions, key benefits, product ranges, technical tables, applications and feature lists are
 * the brochure's own. The "how to choose" notes and the answers to common questions are general engineering
 * guidance written around those tables; they add no figures or commitments of their own. Sizes and
 * specifications are always confirmed on enquiry.
 */

export interface Feature {
  icon: LucideIcon
  title: string
  text?: string
}

export interface RangeItem {
  name: string
  /** series or designation, e.g. "UCP / UCPH" */
  code?: string
  text?: string
  points?: string[]
  /** page for this item, where it has one of its own */
  href?: string
}

export interface SpecRow {
  icon: LucideIcon
  label: string
  /** one value per column of the table */
  values: string[]
}

export interface SpecTable {
  title: string
  /** column headings when the table compares more than one product */
  columns?: string[]
  rows: SpecRow[]
}

export interface Application {
  label: string
  note?: string
  /** photo in public/images/photos */
  image: string
  alt: string
}

export interface GuidePoint {
  title: string
  text: string
}

export interface Faq {
  q: string
  a: string
}

/** Animated line drawing shown with each category (components/ui/MechanismArt). */
export type MechanismKind = 'bearing' | 'belt' | 'rack' | 'pillow' | 'guideway' | 'endmill' | 'cnc'

export interface ProductCategory {
  id: string
  name: string
  /** short name for menus and cards */
  shortName: string
  /** brand the range is supplied from, where the brochure names one */
  brand?: string
  brandNote?: string
  tagline: string
  intro: string
  /** one line for cards and search results */
  summary: string
  image: string
  imageAlt: string
  art: MechanismKind
  benefits: Feature[]
  rangeTitle: string
  range: RangeItem[]
  specs: SpecTable
  applications: Application[]
  /** "Suitable industries" where the brochure lists them */
  industries?: string[]
  /** "Features at a glance", "Key advantages" or "Why choose" row */
  highlightsTitle?: string
  highlights?: Feature[]
  guideTitle: string
  guide: GuidePoint[]
  /** what to include in an enquiry */
  enquiryHint: string
  faqs: Faq[]
  /** words buyers search with; used for page keywords and the site search */
  keywords: string[]
}

export const NBC_BEARINGS_ID = 'nbc-bearings'
export const UNITS_ID = 'pillow-block-bearing-units'

export const productCategories: ProductCategory[] = [
  {
    id: NBC_BEARINGS_ID,
    name: 'NBC Bearings',
    shortName: 'Bearings',
    brand: 'NBC Bearings',
    brandNote: 'Authorised Distributor',
    tagline: 'Precision. Performance. Reliability.',
    intro:
      'As an Authorised Distributor of NBC Bearings, we provide a comprehensive range of high-performance bearings for diverse industrial applications.',
    summary: 'Ball, roller, needle and thrust bearings from NBC, for bores from 5 mm to 500 mm and above.',
    image: 'cat-bearings',
    imageAlt: 'Three deep groove ball bearings of different sizes',
    art: 'bearing',
    benefits: [
      { icon: Weight, title: 'High Load Capacity' },
      { icon: Gauge, title: 'Low Friction' },
      { icon: Clock, title: 'Long Life' },
      { icon: TrendingUp, title: 'Smooth Operation' },
      { icon: ShieldCheck, title: 'Reliable Performance' },
    ],
    rangeTitle: 'Product Range',
    range: [
      { name: 'Deep Groove Ball Bearings', text: 'Versatile, high-speed and low-maintenance', href: '/products/deep-groove-ball' },
      { name: 'Angular Contact Bearings', text: 'High axial and radial load capacity', href: '/products/angular-contact-ball' },
      { name: 'Cylindrical Roller Bearings', text: 'High radial load and high rigidity', href: '/products/cylindrical-roller' },
      { name: 'Spherical Roller Bearings', text: 'Heavy load, misalignment tolerance', href: '/products/spherical-roller' },
      { name: 'Needle Roller Bearings', text: 'Compact design with high load capacity', href: '/products/needle-roller' },
      { name: 'Thrust Bearings & More', text: 'For axial load applications', href: '/products/thrust-ball' },
    ],
    specs: {
      title: 'Technical Highlights',
      rows: [
        { icon: Cog, label: 'Bearing types', values: ['Ball, roller, needle, thrust'] },
        { icon: MoveHorizontal, label: 'Bore size range', values: ['Ø 5 mm – 500 mm+'] },
        { icon: Gauge, label: 'Speed capability', values: ['Up to 30,000 RPM (type and size dependent)'] },
        { icon: Weight, label: 'Load capacity', values: ['High radial and axial loads'] },
        { icon: Thermometer, label: 'Operating temperature', values: ['-30 °C to +150 °C (higher with special designs)'] },
        { icon: Award, label: 'Accuracy classes', values: ['P0, P6, P5 and higher (as per ISO standards)'] },
      ],
    },
    applications: [
      { label: 'Machine Tools', image: 'app-rack-machine-tools', alt: 'Spindle of a CNC machining centre above a machine table' },
      { label: 'Material Handling', image: 'app-belt-material-handling', alt: 'Roller conveyor line in a warehouse' },
      { label: 'Industrial Machinery', image: 'app-industrial-motor', alt: 'Blue industrial electric motor' },
      { label: 'Automation', image: 'app-belt-automation', alt: 'Yellow industrial robot arm on an assembly line' },
      { label: 'Process Industries', image: 'ind-oil-gas', alt: 'Process plant columns and pipework at dusk' },
      { label: 'Automotive & EV', image: 'ind-automotive', alt: 'Car body on a robotic assembly line' },
    ],
    guideTitle: 'Choosing the Right Bearing',
    guide: [
      {
        title: 'Start with the load',
        text: 'Mainly radial loads suit deep groove ball and cylindrical roller bearings. Combined radial and axial loads call for angular contact or tapered roller bearings, and purely axial loads for thrust bearings.',
      },
      {
        title: 'Then the speed',
        text: 'Ball bearings generally run faster than roller bearings of the same size, while roller bearings carry more load. The speed a bearing can reach depends on its type, size, cage and lubrication.',
      },
      {
        title: 'Allow for misalignment',
        text: 'Where shafts deflect or housings cannot be aligned accurately, self-aligning ball bearings and spherical roller bearings compensate without overloading the rolling elements.',
      },
      {
        title: 'Check the space',
        text: 'Needle roller bearings give high load capacity in a very small radial section, which helps where the housing bore is limited.',
      },
    ],
    enquiryHint: 'the bearing number (or bore, outside diameter and width), seals or shields, clearance, quantity and the application',
    faqs: [
      {
        q: 'Is Sarga Bharath Industries an authorised distributor of NBC bearings?',
        a: 'Yes. Sarga Bharath Industries is an Authorised Distributor of NBC Bearings and supplies the range to manufacturers across India from its office in Bengaluru.',
      },
      {
        q: 'Which NBC bearing types and sizes do you supply?',
        a: 'Deep groove ball, angular contact, self-aligning, taper roller, cylindrical roller, spherical roller, needle roller and thrust bearings, with unit, wheel hub and clutch release bearings. Bore sizes run from Ø 5 mm to 500 mm and above, in accuracy classes P0, P6, P5 and higher.',
      },
      {
        q: 'How can I tell if an NBC bearing is genuine?',
        a: 'Install the NBC Connect app from the Google Play Store, choose the authenticity check, and scan the QR code on the carton or type in its unique code. Buying through an authorised distributor is the simplest safeguard.',
      },
      {
        q: 'Do you supply NBC bearings for cars, two-wheelers and tractors?',
        a: 'Yes. The NBC range includes wheel hub, clutch release, engine and gearbox bearings for two-wheelers, cars, utility vehicles, trucks and tractors. Our bearings by vehicle page lists the numbers by maker and model.',
      },
      {
        q: 'What should I send to get a bearing quotation?',
        a: 'Send the bearing number printed on the old bearing, or its bore, outside diameter and width, along with any suffixes for seals, shields or clearance, the quantity and where it is used. A photo on WhatsApp works too.',
      },
    ],
    keywords: [
      'NBC bearings distributor',
      'NBC bearing dealer Bangalore',
      'ball bearing supplier India',
      'roller bearing supplier',
      'deep groove ball bearing',
      'spherical roller bearing',
      'industrial bearings Bengaluru',
      'NBC bearing number list',
      'NBC bearing price enquiry',
      'taper roller bearing',
      'wheel hub bearing India',
    ],
  },
  {
    id: 'timing-belts-pulleys',
    name: 'Timing Belts & Pulleys',
    shortName: 'Timing Belts & Pulleys',
    tagline: 'Smooth Motion. High Efficiency.',
    intro:
      'Our range of timing belts and pulleys ensures reliable and accurate power transmission for modern industrial applications.',
    summary: 'Synchronous belts and precision machined pulleys in HTD, STD, RPP, AT and GT profiles, 2 mm to 14 mm pitch.',
    image: 'cat-timing-belts',
    imageAlt: 'Rubber timing belt with two aluminium timing pulleys',
    art: 'belt',
    benefits: [
      { icon: Crosshair, title: 'High Precision', text: 'Accurate and slip-free power transmission' },
      { icon: VolumeX, title: 'Low Noise', text: 'Quiet and smooth operation' },
      { icon: InfinityIcon, title: 'Long Service Life', text: 'Durable with low maintenance' },
      { icon: Weight, title: 'Excellent Load Capacity', text: 'Handles high torque and dynamic loads' },
    ],
    rangeTitle: 'Product Range',
    range: [
      { name: 'Timing Belts', text: 'Synchronous belts for precise, positive drive' },
      { name: 'Timing Pulleys', text: 'Precision machined pulleys for timing belt applications' },
    ],
    specs: {
      title: 'Technical Highlights',
      rows: [
        { icon: Settings, label: 'Belt profiles', values: ['HTD, STD, RPP, AT, GT (e.g. 3M, 5M, 8M, 14M, T5, T10, AT5, AT10)'] },
        { icon: MoveHorizontal, label: 'Belt width', values: ['Up to 150 mm (or as per requirement)'] },
        { icon: Ruler, label: 'Pitch range', values: ['2 mm – 14 mm'] },
        { icon: CircleDot, label: 'Pulley types', values: ['Pilot bore, taper lock, keyed, custom'] },
        { icon: Layers, label: 'Materials', values: ['High-strength rubber (neoprene) with fibreglass / aramid cord, polyurethane (PU)'] },
        { icon: Thermometer, label: 'Operating temperature', values: ['-30 °C to +80 °C (rubber), -30 °C to +110 °C (PU)'] },
      ],
    },
    applications: [
      { label: 'Automation Systems', image: 'app-belt-automation', alt: 'Yellow industrial robot arm on an assembly line' },
      { label: 'Machine Tools', image: 'app-belt-machine-tools', alt: 'Machine tool spindle above a T-slot table' },
      { label: 'Packaging Machines', image: 'app-belt-packaging', alt: 'Cartons moving along a packaging line' },
      { label: 'Material Handling', image: 'app-belt-material-handling', alt: 'Roller conveyor line in a warehouse' },
    ],
    guideTitle: 'Choosing a Timing Belt Drive',
    guide: [
      {
        title: 'Profile and pitch',
        text: 'Trapezoidal profiles such as T5, T10, AT5 and AT10 are common on conveying and positioning drives. Curvilinear profiles such as HTD, STD, RPP and GT, in 3M, 5M, 8M and 14M pitches, carry higher torque.',
      },
      {
        title: 'Belt and pulley as a pair',
        text: 'A timing belt only runs correctly on a pulley of the same profile and pitch, so replace or specify them together and check the tooth count on both pulleys.',
      },
      {
        title: 'Belt material',
        text: 'Neoprene rubber belts with fibreglass or aramid cord suit general power transmission. Polyurethane belts are chosen for clean running, conveying and positioning duties, and work to a higher temperature.',
      },
      {
        title: 'Pulley bore',
        text: 'Pilot bore pulleys are finished to your shaft, taper lock pulleys mount with a standard bush, and keyed or custom bores are made to drawing.',
      },
    ],
    enquiryHint: 'the belt profile and pitch, width, length or number of teeth, and for pulleys the number of teeth and bore type',
    faqs: [
      {
        q: 'Which timing belt profiles are available?',
        a: 'HTD, STD, RPP, AT and GT profiles, for example 3M, 5M, 8M, 14M, T5, T10, AT5 and AT10, in pitches from 2 mm to 14 mm and widths up to 150 mm or as required.',
      },
      {
        q: 'Do you supply timing pulleys with a finished bore?',
        a: 'Yes. Timing pulleys are available with a pilot bore, taper lock bush mounting, keyed bore or a custom bore to suit the shaft.',
      },
      {
        q: 'How do I identify a timing belt for replacement?',
        a: 'Read the code printed on the back of the belt, which normally gives the length, profile and width. If it has worn off, measure the pitch between tooth centres, count the teeth and measure the width.',
      },
    ],
    keywords: [
      'timing belt supplier India',
      'timing pulley manufacturer',
      'HTD timing belt',
      'T5 T10 AT5 AT10 timing belt',
      'synchronous belt',
      'PU timing belt',
      'timing belt pulley Bangalore',
    ],
  },
  {
    id: 'rack-and-pinion',
    name: 'Rack & Pinion Systems',
    shortName: 'Rack & Pinion',
    tagline: 'Precision Motion Control.',
    intro:
      'Our rack and pinion solutions deliver high accuracy and smooth linear motion, ideal for heavy-duty applications.',
    summary: 'Straight and helical racks with matching pinions, module 0.5 to 12, hardened and ground to DIN 6.',
    image: 'cat-rack-pinion',
    imageAlt: 'Spur pinion gear meshing with a straight gear rack',
    art: 'rack',
    benefits: [
      { icon: Crosshair, title: 'High Precision', text: 'Accurate and repeatable linear motion' },
      { icon: ShieldCheck, title: 'Robust Design', text: 'High strength, rigidity and durability' },
      { icon: InfinityIcon, title: 'Long Operational Life', text: 'Reliable performance with low maintenance' },
    ],
    rangeTitle: 'Product Range',
    range: [
      { name: 'Racks', points: ['Straight racks', 'Helical racks', 'Hardened and ground racks'] },
      { name: 'Pinions', points: ['Spur pinions', 'Helical pinions', 'Hardened and ground pinions'] },
    ],
    specs: {
      title: 'Technical Highlights',
      rows: [
        { icon: Settings, label: 'Module range', values: ['0.5 – 12 (higher on request)'] },
        { icon: MoveHorizontal, label: 'Rack length', values: ['Up to 3,000 mm (segment and jointed options)'] },
        { icon: Target, label: 'Accuracy class', values: ['Up to DIN 6 / ISO 1328'] },
        { icon: Layers, label: 'Material', values: ['High-grade alloy steel (e.g. C45, 42CrMo4, modified options)'] },
        { icon: Hammer, label: 'Tooth treatment', values: ['Induction hardened / case hardened (up to 55 – 62 HRC)'] },
        { icon: SlidersHorizontal, label: 'Mounting options', values: ['With mounting holes, customised as per application'] },
      ],
    },
    applications: [
      { label: 'Machine Tools', note: 'CNC / VMC / HMC', image: 'app-rack-machine-tools', alt: 'Spindle of a CNC machining centre above a machine table' },
      { label: 'Automation Systems', image: 'app-rack-automation', alt: 'Linear axis with a cable carrier on an automation system' },
      { label: 'Material Handling', image: 'app-rack-material-handling', alt: 'Overhead gantry crane in a warehouse' },
      { label: 'Gantry & Positioning Systems', image: 'app-rack-gantry', alt: 'Gantry machine with a travelling cross beam' },
    ],
    industries: ['Machine Tool Manufacturing', 'Industrial Automation', 'Material Handling', 'Packaging Machinery', 'General Manufacturing'],
    guideTitle: 'Specifying a Rack and Pinion Drive',
    guide: [
      {
        title: 'Module',
        text: 'The module sets the tooth size and with it the force the drive can transmit. Rack and pinion must share the same module and pressure angle to mesh.',
      },
      {
        title: 'Straight or helical teeth',
        text: 'Helical teeth engage gradually, so they run more quietly and smoothly at speed and carry more load, at the cost of a small axial force. Straight teeth are simpler to align and mount.',
      },
      {
        title: 'Accuracy and hardness',
        text: 'Hardened and ground racks give the positioning accuracy and wear life needed on CNC axes. Milled or induction hardened racks suit handling and transfer axes.',
      },
      {
        title: 'Long travels',
        text: 'Travel beyond a single rack length is built by joining rack segments end to end, which is why jointed options and mounting holes matter at the design stage.',
      },
    ],
    enquiryHint: 'the module, straight or helical teeth, accuracy class, travel length, and the pinion tooth count and bore',
    faqs: [
      {
        q: 'What module range and rack lengths are available?',
        a: 'Racks and pinions are available from module 0.5 to module 12, with higher modules on request. Rack lengths go up to 3,000 mm, with segment and jointed options for longer travels.',
      },
      {
        q: 'Are hardened and ground racks available?',
        a: 'Yes. The range includes hardened and ground racks and pinions, with induction or case hardened teeth up to 55 – 62 HRC and accuracy up to DIN 6 / ISO 1328.',
      },
      {
        q: 'Where are rack and pinion drives used instead of ball screws?',
        a: 'On long axes. A rack and pinion keeps the same stiffness over any travel length, so it is the usual choice for gantries, large CNC machines, material handling axes and positioning systems.',
      },
    ],
    keywords: [
      'rack and pinion supplier India',
      'gear rack manufacturer',
      'helical rack and pinion',
      'hardened ground rack',
      'CNC rack and pinion',
      'module rack',
      'pinion gear Bangalore',
    ],
  },
  {
    id: UNITS_ID,
    name: 'Pillow Blocks & Bearing Units',
    shortName: 'Pillow Blocks & Bearing Units',
    tagline: 'Strong Support. Lasting Performance.',
    intro: 'A wide range of pillow blocks and bearing units for easy mounting and reliable operation.',
    summary: 'UCP, UCF, UCFL and UCT mounted bearing units for shafts from 12 mm to 140 mm.',
    image: 'cat-pillow-blocks',
    imageAlt: 'Blue cast iron pillow block bearing units in four sizes',
    art: 'pillow',
    benefits: [
      { icon: ShieldCheck, title: 'Robust Housing', text: 'High-strength, durable housing for tough industrial environments' },
      { icon: Weight, title: 'High Load Capacity', text: 'Handles radial and moderate axial loads with reliability' },
      { icon: Wrench, title: 'Easy Installation', text: 'Simple mounting, alignment and maintenance' },
    ],
    rangeTitle: 'Product Range',
    range: [
      { name: 'Pillow Block Units', code: 'UCP / UCPH', text: 'For general-purpose applications' },
      { name: 'Flange Bearing Units', code: 'UCF / UCFC', text: 'Compact and rigid mounting' },
      { name: '2-Bolt Flange Units', code: 'UCFL', text: 'Space-saving and easy to fit' },
      { name: 'Take-Up Units', code: 'UCT / UCPA', text: 'For adjustable shaft positioning' },
    ],
    specs: {
      title: 'Technical Specifications',
      rows: [
        { icon: CircleDot, label: 'Bearing type', values: ['Insert ball bearing (e.g. UC series)'] },
        { icon: Blocks, label: 'Housing material', values: ['Cast iron (FC200 / FC250), ductile iron or pressed steel'] },
        { icon: MoveHorizontal, label: 'Bore size range', values: ['Ø 12 mm – 140 mm (1/2" – 5 1/2")'] },
        { icon: Weight, label: 'Load capacity', values: ['High radial load and moderate axial load'] },
        { icon: Thermometer, label: 'Operating temperature', values: ['-20 °C to +100 °C (up to +120 °C with special seals / grease)'] },
        { icon: Droplet, label: 'Sealing options', values: ['Contact seal (standard), triple-lip / metal shield (optional)'] },
        { icon: Syringe, label: 'Lubrication', values: ['Pre-greased, with re-greasing facility (through a grease nipple)'] },
      ],
    },
    applications: [
      { label: 'Conveyors & Material Handling', image: 'app-pillow-conveyors', alt: 'Cartons on a roller conveyor' },
      { label: 'Agricultural Machinery', image: 'app-pillow-agricultural', alt: 'Combine harvester working in a wheat field' },
      { label: 'Industrial Equipment', note: 'Fans, blowers, crushers, etc.', image: 'app-pillow-industrial', alt: 'Industrial centrifugal blower driven by an electric motor' },
    ],
    highlightsTitle: 'Features at a Glance',
    highlights: [
      { icon: Settings, title: 'Reliable & Durable' },
      { icon: Target, title: 'Versatile Applications' },
      { icon: Layers, title: 'Multiple Configurations' },
      { icon: Wrench, title: 'Low Maintenance' },
      { icon: TrendingUp, title: 'Long Service Life' },
    ],
    guideTitle: 'Choosing a Mounted Bearing Unit',
    guide: [
      {
        title: 'Pillow block or flange',
        text: 'Pillow block units (UCP) sit on a surface parallel to the shaft. Flange units bolt to a surface the shaft passes through: four-bolt UCF where rigidity matters, two-bolt UCFL where space is tight.',
      },
      {
        title: 'Take-up units',
        text: 'UCT take-up units slide in a frame so the shaft position can be adjusted, which is how conveyor belts and chains are tensioned.',
      },
      {
        title: 'Self-aligning insert',
        text: 'The insert bearing has a spherical outside diameter that seats in the housing, so the unit takes up the misalignment that comes from mounting on fabricated frames.',
      },
      {
        title: 'Reading the size',
        text: 'The last two digits of the unit give the shaft size: multiply them by five for bores of 20 mm and above, so a UCP 205 fits a 25 mm shaft.',
      },
    ],
    enquiryHint: 'the unit type (for example UCP, UCF, UCFL or UCT), the shaft diameter, quantity and the application',
    faqs: [
      {
        q: 'Which pillow block and flange units do you supply?',
        a: 'Pillow block units (UCP / UCPH), four-bolt and round flange units (UCF / UCFC), two-bolt flange units (UCFL) and take-up units (UCT / UCPA), for shaft sizes from Ø 12 mm to 140 mm (1/2" to 5 1/2").',
      },
      {
        q: 'What is the difference between UCP and UCF bearing units?',
        a: 'Both use the same UC insert bearing. A UCP is a pillow block that mounts on a base parallel to the shaft, while a UCF is a square four-bolt flange unit that mounts on a wall or plate at right angles to the shaft.',
      },
      {
        q: 'Do bearing units need lubrication after fitting?',
        a: 'They are supplied pre-greased and can be re-greased in service through the grease nipple on the housing. The interval depends on speed, temperature and how dusty or wet the surroundings are.',
      },
    ],
    keywords: [
      'pillow block bearing supplier India',
      'UCP bearing',
      'UCF flange bearing unit',
      'UCFL bearing',
      'UCT take-up unit',
      'mounted bearing units',
      'plummer block bearing Bangalore',
      'NBC UC bearing',
      'triple lip seal bearing R3',
    ],
  },
  {
    id: 'machine-guideways',
    name: 'Machine Guideways',
    shortName: 'Machine Guideways',
    tagline: 'Precision Movement. Superior Stability.',
    intro: 'Our machine guideways provide high rigidity and smooth movement for precision machinery.',
    summary: 'Box and slide ways for machine tools, and ball and roller type linear guideways with flange or square blocks.',
    image: 'cat-guideways',
    imageAlt: 'Two linear guideway rails with ball-type carriage blocks',
    art: 'guideway',
    benefits: [
      { icon: Crosshair, title: 'High Accuracy', text: 'Ensures precise and repeatable motion' },
      { icon: Layers, title: 'Excellent Rigidity', text: 'Withstands heavy loads, high cutting forces and vibration' },
      { icon: InfinityIcon, title: 'Long Life', text: 'Durable construction for reliable and low-maintenance operation' },
    ],
    rangeTitle: 'Product Range',
    range: [
      {
        name: 'Machine Tool Guideways',
        code: 'Box / Slide Ways',
        points: ['Hardened and ground ways', 'High damping and rigidity', 'For CNC / VMC / HMC / heavy-duty machines'],
      },
      {
        name: 'Linear Guideways',
        code: 'Ball / Roller Type',
        points: ['High-precision linear motion', 'Low friction and smooth operation', 'Flange / square (block) types'],
      },
    ],
    specs: {
      title: 'Technical Specifications',
      columns: ['Machine tool guideways (box / slide ways)', 'Linear guideways (ball / roller type)'],
      rows: [
        { icon: Layers, label: 'Type', values: ['Box / slide / V-flat ways', 'Ball type / roller type'] },
        { icon: Settings, label: 'Material', values: ['High-grade cast iron (e.g. FG260 / FC300)', 'Alloy steel (e.g. SUJ2 / 100Cr6)'] },
        { icon: Gem, label: 'Hardness', values: ['Induction hardened (≈ 50 – 60 HRC)', '≈ 58 – 62 HRC'] },
        { icon: Target, label: 'Accuracy', values: ['Up to Grade P (precision grinding and scraping)', 'C, H, P, SP, UP (as per ISO 14728)'] },
        { icon: Weight, label: 'Load capacity', values: ['Very high (suitable for heavy cutting and high vibration)', 'High (radial, reverse radial and lateral loads)'] },
        { icon: Gauge, label: 'Max. speed', values: ['Application dependent (typically up to 60 m/min)', 'Up to 5 m/s (≈ 300 m/min)'] },
        { icon: Thermometer, label: 'Operating temperature', values: ['-10 °C to +80 °C (higher on request)', '-10 °C to +80 °C (extended range on request)'] },
        { icon: Droplet, label: 'Lubrication', values: ['Centralised or manual (lubrication oil)', 'Grease or oil (with optional centralised system)'] },
      ],
    },
    applications: [
      { label: 'CNC Machines', note: 'VMC / HMC / VTL', image: 'app-guide-cnc', alt: 'CNC spindle cutting metal with coolant' },
      { label: 'Heavy-Duty Machine Tools', note: 'Boring / milling / planer', image: 'app-guide-heavy-duty', alt: 'Large bed-type milling machine in a workshop' },
      { label: 'Automation Systems', note: 'Linear axes / gantry', image: 'app-guide-automation', alt: 'Linear axis with a cable carrier' },
      { label: 'Precision Machinery', note: 'Grinding / inspection / special purpose', image: 'app-guide-precision', alt: 'Precision surface grinding machine' },
    ],
    highlightsTitle: 'Features at a Glance',
    highlights: [
      { icon: Settings, title: 'High Rigidity' },
      { icon: Crosshair, title: 'Precise Movement' },
      { icon: Activity, title: 'Vibration Damping' },
      { icon: Layers, title: 'Multiple Configurations' },
      { icon: Puzzle, title: 'Easy Integration' },
      { icon: TrendingUp, title: 'Reliable & Long Service Life' },
    ],
    guideTitle: 'Box Ways or Linear Guideways?',
    guide: [
      {
        title: 'Box and slide ways',
        text: 'Sliding contact over a large area gives very high rigidity and damps vibration, which suits heavy cutting on boring, milling and planing machines. Traverse speeds are lower, typically up to 60 m/min.',
      },
      {
        title: 'Linear guideways',
        text: 'Recirculating balls or rollers roll between rail and block, so friction is low and speeds up to 5 m/s are possible. They are the usual choice for fast, accurate axes on CNC machines and automation.',
      },
      {
        title: 'Ball or roller type',
        text: 'Ball type guideways run with the least friction. Roller type guideways have line contact, giving higher rigidity and load capacity for the same size.',
      },
      {
        title: 'Accuracy class',
        text: 'Linear guideways are supplied in classes C (normal), H (high), P (precision), SP (super precision) and UP (ultra precision). Normal and high grades suit handling axes; precision grades and above are used on machine tool and inspection axes.',
      },
    ],
    enquiryHint: 'the rail size, block type (flange or square), number of blocks per rail, rail length, accuracy class and preload',
    faqs: [
      {
        q: 'What types of guideways do you supply?',
        a: 'Machine tool guideways (box, slide and V-flat ways in hardened and ground cast iron) and linear guideways in ball and roller types, with flange or square blocks.',
      },
      {
        q: 'Which accuracy classes are available for linear guideways?',
        a: 'Linear guideways are available in accuracy classes C, H, P, SP and UP, in alloy steel hardened to about 58 – 62 HRC.',
      },
      {
        q: 'How fast can a linear guideway run?',
        a: 'Up to 5 m/s, about 300 m/min, depending on size and lubrication. Box and slide ways are application dependent and typically run up to 60 m/min.',
      },
    ],
    keywords: [
      'linear guideways supplier India',
      'LM guide',
      'linear motion guide rail and block',
      'machine tool guideways',
      'box way slide way',
      'roller linear guide',
      'linear guide Bangalore',
    ],
  },
  {
    id: 'cutting-tools',
    name: 'Cutting Tools – Value Tools',
    shortName: 'Cutting Tools',
    brand: 'Value Tools',
    brandNote: 'Standard & Special Cutting Tools',
    tagline: 'Precision Tools for Perfect Finish.',
    intro: 'A comprehensive range of high-performance cutting tools from Value Tools for your machining needs.',
    summary: 'Solid carbide end mills and drills, taps, inserts, milling cutters and PCD tools from Value Tools.',
    image: 'cat-cutting-tools',
    imageAlt: 'Row of solid carbide end mills and drills in increasing sizes',
    art: 'endmill',
    benefits: [
      { icon: Crosshair, title: 'High Precision', text: 'Accurate, repeatable and consistent machining' },
      { icon: Layers, title: 'High Performance', text: 'Excellent material removal and surface finish' },
      { icon: ShieldCheck, title: 'Long Tool Life', text: 'Optimised geometries and advanced coatings' },
      { icon: Settings, title: 'Wide Application Range', text: 'Standard and customised solutions for diverse industries' },
    ],
    rangeTitle: 'Product Range',
    range: [
      { name: 'End Mills', text: 'Solid carbide end mills (flat, ball, corner radius, roughing and finishing)' },
      { name: 'Drills', text: 'Carbide drills, step drills, centre drills and form drills' },
      { name: 'Taps & Thread Mills', text: 'HSS taps (through and blind) and 60° metric thread milling cutters' },
      { name: 'Inserts', text: 'PCD / CBN tipped inserts and coated carbide inserts' },
      { name: 'Milling Cutters', text: 'Face mills, shell mills and high-feed cutters' },
      { name: 'PCD & Boring Tools', text: 'PCD boring tools, step reamers, valve seat and guide tools' },
    ],
    specs: {
      title: 'Technical Capabilities',
      rows: [
        { icon: Settings, label: 'Tool material', values: ['Solid carbide, PCD, CBN, HSS'] },
        { icon: Layers, label: 'Coatings', values: ['TiN, TiAlN, AlTiN, AlCrN, DLC (application specific)'] },
        { icon: CircleDot, label: 'Diameter range', values: ['Ø 0.2 mm – 32 mm+ (custom sizes on request)'] },
        { icon: Ruler, label: 'Length / reach', values: ['Standard and extended length options'] },
        { icon: Gem, label: 'Work material', values: ['Aluminium, cast iron, steel, stainless steel, hardened steel (up to 65 HRC) and non-ferrous materials'] },
        { icon: Target, label: 'Accuracy', values: ['High-precision manufacturing with controlled tolerances'] },
        { icon: Blocks, label: 'Interfaces', values: ['HSK A and C (32 / 40 / 50 / 63 / 100), BT and other modular holders'] },
      ],
    },
    applications: [
      { label: 'Automotive Industry', image: 'app-tool-automotive', alt: 'Machined aluminium engine cylinder block' },
      { label: 'Aerospace Industry', image: 'app-tool-aerospace', alt: 'Machined turbine fan blades' },
      { label: 'Machine Building', image: 'app-tool-machine-building', alt: 'End mill machining a steel mould cavity' },
      { label: 'Wood Working Industry', image: 'app-tool-wood', alt: 'Router cutter machining a timber board' },
    ],
    highlightsTitle: 'Why Choose Value Tools',
    highlights: [
      { icon: Sparkles, title: '25,000+ Products & Variants' },
      { icon: PencilRuler, title: 'Standard & Customised Tools' },
      { icon: Gauge, title: 'Tools for High-Volume Machining' },
      { icon: Handshake, title: 'Technical Support & Application Assistance' },
      { icon: Truck, title: 'On-Time Delivery' },
    ],
    guideTitle: 'Matching the Tool to the Job',
    guide: [
      {
        title: 'Work material first',
        text: 'Tool grade and coating follow the material being cut. AlTiN and AlCrN coatings suit steels and hardened steels, while DLC coated or PCD tools are used on aluminium and other non-ferrous materials.',
      },
      {
        title: 'Geometry',
        text: 'Flat end mills cut slots and shoulders, ball nose tools follow 3D surfaces, and corner radius tools protect the cutting edge. Roughing geometries remove material quickly; finishing geometries leave the surface.',
      },
      {
        title: 'Reach and rigidity',
        text: 'Use the shortest tool that reaches the feature. Extended length tools are available for deep pockets, but stick-out reduces rigidity and the cutting data has to allow for it.',
      },
      {
        title: 'Special tools',
        text: 'Step drills, form tools, step reamers and valve seat and guide tools combine operations in one pass, which is where the cycle time is saved in high-volume machining.',
      },
    ],
    enquiryHint: 'the tool type, diameter, flute and overall length, the work material and hardness, and a drawing for special tools',
    faqs: [
      {
        q: 'Which cutting tools are available from Value Tools?',
        a: 'Solid carbide end mills and drills, step, centre and form drills, HSS taps and thread milling cutters, PCD / CBN tipped and coated carbide inserts, face, shell and high-feed milling cutters, and PCD boring tools, step reamers and valve seat and guide tools.',
      },
      {
        q: 'Which coatings and diameters can be supplied?',
        a: 'TiN, TiAlN, AlTiN, AlCrN and DLC coatings, chosen for the application, on tools from Ø 0.2 mm to 32 mm and above, with custom sizes on request.',
      },
      {
        q: 'Can special cutting tools be made to a drawing?',
        a: 'Yes. Alongside standard tools, the range covers customised tools for specific components and high-volume machining. Share the component drawing, work material and machine details with your enquiry.',
      },
    ],
    keywords: [
      'cutting tools supplier India',
      'solid carbide end mill',
      'carbide drill',
      'PCD CBN inserts',
      'thread mill',
      'special cutting tools manufacturer',
      'CNC cutting tools Bangalore',
    ],
  },
]

export const categoryById = (id: string | undefined) => productCategories.find((c) => c.id === id)

// types that the brochure leaves out but the NBC Product Range Book lists part numbers for
const inRangeBook = ['self-aligning-ball', 'tapered-roller', 'spherical-roller-thrust']

/**
 * True for the bearing types named as NBC in the company brochure or listed in the NBC Product Range Book. Four-row
 * roller bearings are in neither, so their page does not say that the type is supplied from NBC.
 */
export const isNbcType = (bearingId: string) =>
  inRangeBook.includes(bearingId) || categoryById(NBC_BEARINGS_ID)!.range.some((item) => item.href === `/products/${bearingId}`)
