import { LazyMotion, MotionConfig, domMax } from 'framer-motion'
import { Outlet, Route, Routes } from 'react-router'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { ScrollManager } from './components/layout/ScrollManager'
import { Seo } from './components/layout/Seo'
import { CallButton } from './components/ui/CallButton'
import { WhatsAppButton } from './components/ui/WhatsAppButton'
import { EnquiryProvider } from './context/EnquiryProvider'
import { routes } from './lib/routes'
import { IndustriesPage } from './pages/IndustriesPage'
import { MachiningPage } from './pages/MachiningPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { NbcToolRoute } from './pages/nbc/NbcToolRoute'
import { AboutPage, ContactPage, HomePage, ProductDetailPage, ProductsPage, SolutionsPage, TechnologiesPage } from './pages/pages'

/** Shared frame for every page. The router itself is provided by main.tsx (browser) or the pre-renderer. */
function Layout() {
  return (
    // domMax adds layout animations (filter pills, card reflow) to the core animation features;
    // `strict` flags any accidental use of the full `motion` component.
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <EnquiryProvider>
          <ScrollManager />
          <Seo />
          <a
            href="#main"
            className="sr-only z-[60] rounded bg-navy-900 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to main content
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="focus:outline-none">
            <Outlet />
          </main>
          <Footer />
          <CallButton />
          <WhatsAppButton />
        </EnquiryProvider>
      </MotionConfig>
    </LazyMotion>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path={routes.nbcNumbers} element={<NbcToolRoute tool="numbers" />} />
        <Route path={routes.nbcVehicles} element={<NbcToolRoute tool="vehicles" />} />
        <Route path={routes.nbcCodes} element={<NbcToolRoute tool="codes" />} />
        <Route path={routes.nbcGrease} element={<NbcToolRoute tool="grease" />} />
        <Route path="cnc-machining" element={<MachiningPage />} />
        <Route path="industries" element={<IndustriesPage />} />
        <Route path="solutions" element={<SolutionsPage />} />
        <Route path="solutions/:sector" element={<SolutionsPage />} />
        <Route path="technologies" element={<TechnologiesPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
