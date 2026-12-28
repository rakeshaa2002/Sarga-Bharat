import {
  Bot,
  Car,
  Cog,
  Cpu,
  Cross,
  Drill,
  Fuel,
  Handshake,
  Layers,
  Package,
  Plane,
  Settings,
  Shield,
  Spool,
  TrendingUp,
  Zap,
  type LucideIcon,
} from 'lucide-react'

/*
 * "Industries We Serve", from the company brochure (December 2026): the twelve industries and their
 * descriptions, the introduction and the four key takeaways are the brochure's own.
 */

export interface Industry {
  id: string
  name: string
  text: string
  icon: LucideIcon
  /** photo in public/images/photos */
  image: string
  alt: string
}

export const industriesIntro =
  'We provide high-performance industrial components, precision machining and engineering solutions to a wide range of industries, enabling higher productivity, reliability and long-term value.'

export const industriesTagline = 'Powering Progress Across Industries.'

export const industries: Industry[] = [
  {
    id: 'automotive',
    name: 'Automotive',
    text: 'Components and solutions for high-precision, high-volume manufacturing.',
    icon: Car,
    image: 'ind-automotive',
    alt: 'Car body on a robotic assembly line',
  },
  {
    id: 'machine-tools',
    name: 'Machine Tools',
    text: 'Precision components, drive solutions and tooling for CNC, VMC, HMC and special purpose machines.',
    icon: Drill,
    image: 'ind-machine-tools',
    alt: 'Machining centre spindle cutting a metal block',
  },
  {
    id: 'packaging',
    name: 'Packaging',
    text: 'Reliable motion and control components for high-speed and continuous packaging applications.',
    icon: Package,
    image: 'ind-packaging',
    alt: 'Cartons travelling along a packaging conveyor',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    text: 'Precision parts and engineered solutions for electronics manufacturing and assembly lines.',
    icon: Cpu,
    image: 'ind-electronics',
    alt: 'Microchip on a printed circuit board',
  },
  {
    id: 'textile',
    name: 'Textile',
    text: 'Durable and high-precision components for spinning, weaving and finishing machinery.',
    icon: Spool,
    image: 'ind-textile',
    alt: 'Coloured yarn cones on a textile machine',
  },
  {
    id: 'general-engineering',
    name: 'General Engineering',
    text: 'A wide range of standard and customised components for diverse industrial applications.',
    icon: Cog,
    image: 'ind-general-engineering',
    alt: 'Machined steel gears',
  },
  {
    id: 'medical',
    name: 'Medical',
    text: 'High-precision machined components and motion solutions for medical equipment and devices.',
    icon: Cross,
    image: 'ind-medical',
    alt: 'Medical imaging equipment in a clinical room',
  },
  {
    id: 'defence',
    name: 'Defence',
    text: 'Reliable, high-quality components and machining solutions for defence and strategic applications.',
    icon: Shield,
    image: 'ind-defence',
    alt: 'Armoured wheeled vehicle',
  },
  {
    id: 'aerospace',
    name: 'Aerospace',
    text: 'Precision components meeting stringent quality and performance requirements for aerospace applications.',
    icon: Plane,
    image: 'ind-aerospace',
    alt: 'Aircraft turbofan engine in a hangar',
  },
  {
    id: 'automation-robotics',
    name: 'Automation & Robotics',
    text: 'Motion, drive and mechanical solutions for industrial automation and robotic systems.',
    icon: Bot,
    image: 'ind-automation',
    alt: 'Yellow industrial robot arm with a gripper',
  },
  {
    id: 'oil-gas',
    name: 'Oil & Gas',
    text: 'Robust and reliable components for upstream, midstream and downstream operations.',
    icon: Fuel,
    image: 'ind-oil-gas',
    alt: 'Refinery columns and pipework at dusk',
  },
  {
    id: 'power-energy',
    name: 'Power & Energy',
    text: 'Engineered components and services for power generation, renewable energy and related industrial equipment.',
    icon: Zap,
    image: 'ind-power',
    alt: 'Cooling towers of a power station',
  },
]

/** "Key Takeaway" row of the brochure's industries page. */
export const industryTakeaways: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Settings, title: 'Industry-Specific Solutions', text: 'Components and machining matched to how each industry runs its machines.' },
  { icon: Layers, title: 'High Reliability', text: 'Products from established brands, selected and sized for the duty.' },
  { icon: TrendingUp, title: 'Improved Productivity', text: 'The right component, supplied on time, keeps lines and machines running.' },
  { icon: Handshake, title: 'Long-Term Partnership', text: 'Support that continues after supply, through the life of the equipment.' },
]

/** The industry groups listed under "Our Capabilities" in the brochure. */
export const industryGroups = [
  'Machine Tools & Manufacturing',
  'Automation & Material Handling',
  'Packaging & Process Industries',
  'Automotive & EV',
  'General Engineering',
]
