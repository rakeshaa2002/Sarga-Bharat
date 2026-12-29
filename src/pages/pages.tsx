import { Navigate, useParams } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { About } from '../components/sections/About'
import { BearingsSpotlight } from '../components/sections/BearingsSpotlight'
import { Capabilities } from '../components/sections/Capabilities'
import { Contact } from '../components/sections/Contact'
import { CtaBand } from '../components/sections/CtaBand'
import { Downloads } from '../components/sections/Downloads'
import { Faq } from '../components/sections/Faq'
import { GstRegistration } from '../components/sections/GstRegistration'
import { Hero } from '../components/sections/Hero'
import { IndustriesGrid } from '../components/sections/IndustriesGrid'
import { MachiningBand } from '../components/sections/MachiningBand'
import { ProductCategories } from '../components/sections/ProductCategories'
import { ProductTicker } from '../components/sections/ProductTicker'
import { Solutions } from '../components/sections/Solutions'
import { StatsBand } from '../components/sections/StatsBand'
import { SupportProcess } from '../components/sections/SupportProcess'
import { Technologies } from '../components/sections/Technologies'
import { WhyChooseUs } from '../components/sections/WhyChooseUs'
import { solutionSectors, type SolutionSector } from '../data/bearings'
import { categoryById } from '../data/catalogue'
import { company } from '../data/company'
import { homeFaqs } from '../data/faqs'
import { routes, sectorPath } from '../lib/routes'
import { BearingDetailPage } from './BearingDetailPage'
import { CategoryPage } from './CategoryPage'
import { NotFoundPage } from './NotFoundPage'

export function HomePage() {
  return (
    <>
      <Hero />
      <StatsBand />
      <ProductCategories preview />
      <ProductTicker />
      <BearingsSpotlight />
      <MachiningBand />
      <IndustriesGrid preview />
      <SupportProcess />
      <Downloads />
      <WhyChooseUs />
      <Faq faqs={homeFaqs} tone="tint" />
      <CtaBand />
    </>
  )
}

export function ProductsPage() {
  return (
    <>
      <PageHeader
        eyebrow={company.strapline}
        title="Our Products"
        subtitle={`NBC bearings, timing belts and pulleys, rack and pinion systems, pillow block bearing units, machine guideways and cutting tools, supplied across India from ${company.location}.`}
        crumbs={[{ label: 'Products' }]}
      />
      <ProductCategories />
      <MachiningBand />
      <SupportProcess />
      <Downloads />
      <CtaBand title="Can't Find What You Need?" text="Tell us the part, size or application. If it is a mechanical component for a machine, our team will check whether we can source it." />
    </>
  )
}

/** /products/<id> is a product category when the id names one, otherwise a bearing type. */
export function ProductDetailPage() {
  const { id } = useParams()
  const category = categoryById(id)
  if (category) return <CategoryPage key={category.id} category={category} />
  return <BearingDetailPage />
}

export function SolutionsPage() {
  const { sector } = useParams()
  if (!sector) return <Navigate to={sectorPath(solutionSectors[0].id)} replace />
  const match = solutionSectors.find((s) => s.id === sector)
  if (!match) return <NotFoundPage />
  return (
    <>
      <PageHeader
        title={match.title}
        subtitle={match.intro}
        crumbs={[{ label: 'Industries', to: routes.industries }, { label: match.tabLabel }]}
      />
      <Solutions activeId={match.id as SolutionSector['id']} />
      <CtaBand title={`Discuss Your ${match.tabLabel} Bearing Requirement`} />
    </>
  )
}

export function TechnologiesPage() {
  return (
    <>
      <PageHeader
        title="Specialised Bearing Technologies"
        subtitle="Low-torque, electrically insulated, sensor-integrated, hybrid ceramic, corrosion-resistant and high-speed bearings for demanding applications."
        crumbs={[{ label: 'Industries', to: routes.industries }, { label: 'Technologies' }]}
      />
      <Technologies />
      <CtaBand />
    </>
  )
}

export function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow={company.strapline}
        title={`About ${company.name}`}
        subtitle={company.profile[0]}
        crumbs={[{ label: 'About Us' }]}
      />
      <About />
      <Capabilities />
      <SupportProcess />
      <WhyChooseUs aboutLink={false} />
      <CtaBand title={company.closing} />
    </>
  )
}

export function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow={company.promise}
        title="Contact Us"
        subtitle={`Request a quote from our ${company.location} team for bearings, power transmission and linear motion products, cutting tools or CNC machining. Call or WhatsApp ${company.whatsapp.display.replaceAll(' ', '\u00a0')}; we supply customers across India.`}
        crumbs={[{ label: 'Contact' }]}
      />
      <Contact />
      <GstRegistration />
    </>
  )
}
