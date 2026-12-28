import {
  Activity,
  Award,
  Boxes,
  ClipboardCheck,
  Crosshair,
  Cuboid,
  FileCheck,
  FlaskConical,
  Layers,
  MonitorCog,
  RotateCw,
  Scaling,
  ShieldCheck,
  Target,
} from 'lucide-react'
import type { Faq, Feature, GuidePoint, SpecTable } from './catalogue'

/*
 * CNC / VMC machining services, from the Hyperprecision Components page of the company brochure
 * (December 2026). Capabilities, services, the technical table, infrastructure, quality points, industries
 * and advantages are the brochure's own. The "what to send" notes and answers are general guidance.
 */

export interface MachiningService {
  name: string
  points: string[]
  image: string
  alt: string
}

export const machining = {
  id: 'cnc-machining',
  name: 'CNC / VMC Machining Services',
  shortName: 'CNC Machining',
  brand: 'Hyperprecision Components',
  brandNote: 'Precision Machining · Engineering Solutions · Contract Manufacturing',
  tagline: 'High-Precision Components. From Prototype to Production.',
  intro:
    'Hyperprecision Components delivers end-to-end precision machining solutions with advanced CNC / VMC capabilities, engineering expertise and stringent quality control.',
  summary: '3, 4 and 5-axis milling, CNC turning with live tooling, jigs and fixtures, and sub-assemblies, to ±0.005 mm.',
  image: 'cnc-parts',
  imageAlt: 'Precision CNC machined aluminium and steel components',
  capabilities: [
    { icon: Crosshair, title: 'High-Precision Machining', text: 'Tight tolerances and superior surface finish' },
    { icon: Layers, title: 'Prototype to Volume', text: 'Flexible and scalable production' },
    { icon: MonitorCog, title: 'Engineering & CAD/CAM Support', text: 'DFM, programming and process optimisation' },
    { icon: Boxes, title: 'Assembly & Sub-Assembly', text: 'Machining, fitment and functional assembly' },
    { icon: Award, title: 'Quality Assurance', text: 'CMM / VMM inspection with full documentation' },
  ] satisfies Feature[],
  services: [
    {
      name: '3 / 4 / 5-Axis CNC Machining',
      points: ['Complex geometry and multi-face machining', 'High accuracy and repeatability'],
      image: 'cnc-multi-axis',
      alt: 'End mill cutting an aluminium block on a machining centre',
    },
    {
      name: 'CNC Turning with Live Tooling',
      points: ['Turning, milling and drilling in a single setup', 'Axial and radial operations, grooves, flats'],
      image: 'cnc-turning',
      alt: 'Turning tool machining a steel shaft on a CNC lathe',
    },
    {
      name: 'Jigs & Fixtures',
      points: ['Design and manufacturing of custom workholding solutions', 'Repeatable and robust setups'],
      image: 'cnc-jigs',
      alt: 'Machined fixture plate with a grid of locating holes',
    },
    {
      name: 'Assembly & Sub-Assembly',
      points: ['Component integration and testing', 'Ready-to-use sub-assemblies'],
      image: 'cnc-assembly',
      alt: 'Machined components arranged on an assembly plate',
    },
  ] satisfies MachiningService[],
  specs: {
    title: 'Technical Capabilities',
    rows: [
      { icon: Cuboid, label: 'Machining processes', values: ['Milling (3 / 4 / 5-axis), turning, drilling, tapping, boring, reaming, thread milling'] },
      { icon: Scaling, label: 'Machining envelope (VMC)', values: ['Up to 800 × 600 × 500 mm (larger sizes on request)'] },
      { icon: RotateCw, label: 'Turning capacity', values: ['Up to Ø 300 mm × 1,000 mm (application dependent)'] },
      { icon: Target, label: 'Accuracy / tolerance', values: ['Up to ±0.005 mm (based on part geometry and process)'] },
      { icon: Activity, label: 'Surface finish', values: ['Down to Ra 0.4 µm (with appropriate process)'] },
      { icon: Layers, label: 'Materials', values: ['Aluminium, stainless steel, alloy and tool steels, cast iron, brass, copper, titanium and engineering plastics (PEEK, POM, nylon, PTFE, etc.)'] },
      { icon: FlaskConical, label: 'Secondary processes', values: ['Anodising, hardening, plating, passivation, sandblasting, powder coating and heat treatment'] },
    ],
  } satisfies SpecTable,
  infrastructure: [
    { name: 'CNC VMCs', note: '3 / 4 / 5-axis', image: 'cnc-infra-vmc', alt: 'CNC vertical machining centre' },
    { name: 'CNC Turning Centres', note: 'With live tooling', image: 'cnc-infra-turning', alt: 'CNC turning centre' },
    { name: 'Metrology & Inspection', note: 'CMM / VMM', image: 'cnc-infra-metrology', alt: 'Coordinate measuring machine probing a component' },
  ],
  quality: [
    { icon: ShieldCheck, title: 'ISO 9001:2015', text: 'Quality Management System' },
    { icon: ClipboardCheck, title: 'In-Process & Final Inspection', text: 'CMM, VMM and precision gauges' },
    { icon: FileCheck, title: 'Full Documentation', text: 'FAI / PPAP (on request), inspection reports and material certificates' },
  ] satisfies Feature[],
  industries: ['Automotive', 'Aerospace', 'Defence', 'Oil & Gas', 'Medical', 'General Engineering'],
  advantages: [
    'Advanced CNC and VMC infrastructure',
    'Skilled team and engineering support',
    'Consistent quality and on-time delivery',
    'Cost-effective and scalable solutions',
  ],
  /** headline figures from the technical table */
  figures: [
    { value: '±0.005 mm', label: 'Tolerance, based on part geometry and process' },
    { value: 'Ra 0.4 µm', label: 'Surface finish, with appropriate process' },
    { value: '800 × 600 × 500', label: 'VMC machining envelope in mm' },
    { value: 'Ø 300 × 1,000', label: 'Turning capacity in mm' },
  ],
  guideTitle: 'What to Send for a Machining Quote',
  guide: [
    {
      title: 'Drawing or model',
      text: 'A dimensioned 2D drawing with tolerances and surface finish, ideally with a 3D model in STEP format for programming.',
    },
    {
      title: 'Material and treatment',
      text: 'The material grade, and any heat treatment or finish such as anodising, plating, passivation or powder coating.',
    },
    {
      title: 'Quantity',
      text: 'Prototype, batch or annual volume. The quantity decides the fixturing and process, and with them the cost per part.',
    },
    {
      title: 'Inspection needs',
      text: 'Whether you need inspection reports, material certificates, or FAI / PPAP documentation with the parts.',
    },
  ] satisfies GuidePoint[],
  faqs: [
    {
      q: 'What tolerances and surface finish can be achieved?',
      a: 'Tolerances up to ±0.005 mm and surface finish down to Ra 0.4 µm, depending on the part geometry and the process used.',
    },
    {
      q: 'What is the largest part that can be machined?',
      a: 'The VMC machining envelope is up to 800 × 600 × 500 mm, with larger sizes on request. Turning capacity is up to Ø 300 mm × 1,000 mm, depending on the application.',
    },
    {
      q: 'Which materials can be machined?',
      a: 'Aluminium, stainless steel, alloy and tool steels, cast iron, brass, copper, titanium and engineering plastics such as PEEK, POM, nylon and PTFE.',
    },
    {
      q: 'Do you take prototype as well as production orders?',
      a: 'Yes. The service runs from prototypes to volume production, with DFM, CAD/CAM programming and process optimisation support, and assembly of ready-to-use sub-assemblies where needed.',
    },
  ] satisfies Faq[],
  keywords: [
    'CNC machining services India',
    'VMC machining job work',
    'precision machined components',
    '5 axis CNC machining',
    'CNC turning with live tooling',
    'jigs and fixtures manufacturer',
    'contract manufacturing Bangalore',
  ],
}
