import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { startSmoothScroll } from './lib/gsap';
import { TransitionProvider } from './components/Transition';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';
import { has3D } from './data/models';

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
// a project's 3D model brings the 3D library with it, so it is fetched only when somebody asks for it
const Project3D = lazy(() => import('./pages/Project3D'));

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
          <Route path="/projects/:slug/3d" element={<Project3D />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
  );
}

/** A project's 3D view fills the screen, so it has no footer under it. */
function Foot() {
  const [, slug] = useLocation().pathname.match(/^\/projects\/([^/]+)\/3d\/?$/) || [];
  return has3D(slug) ? null : <Footer />;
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
        <Foot />
      </TransitionProvider>
    </BrowserRouter>
  );
}
