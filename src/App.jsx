import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { startSmoothScroll } from './lib/gsap';
import { TransitionProvider } from './components/Transition';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';

// the landing page comes first; the others are fetched quietly once it is up, so they open at once
const load = {
  ProjectDetail: () => import('./pages/ProjectDetail'),
  Projects: () => import('./pages/Projects'),
  Contact: () => import('./pages/Contact'),
  About: () => import('./pages/About'),
};
const ProjectDetail = lazy(load.ProjectDetail);
const Projects = lazy(load.Projects);
const Contact = lazy(load.Contact);
const About = lazy(load.About);
const NotFound = lazy(() => import('./pages/NotFound'));

const titles = {
  '/': 'PropAngel | Premium Real Estate in Mira Road, Mumbai',
  '/about': 'About | PropAngel',
  '/projects': 'Projects | PropAngel',
  '/contact': 'Contact | PropAngel',
};

function Pages() {
  const location = useLocation();
  useEffect(() => {
    if (titles[location.pathname]) document.title = titles[location.pathname];
  }, [location.pathname]);

  return (
    <main key={location.pathname}>
      <Suspense fallback={<div className="page-wait" />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
  );
}

export default function App() {
  useEffect(() => {
    startSmoothScroll();
    const t = setTimeout(() => Object.values(load).forEach((get) => get().catch(() => {})), 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <BrowserRouter>
      <TransitionProvider>
        <Nav />
        <Pages />
        <Footer />
      </TransitionProvider>
    </BrowserRouter>
  );
}
