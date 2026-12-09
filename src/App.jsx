import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { startSmoothScroll } from './lib/gsap';
import { TransitionProvider } from './components/Transition';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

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
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
  );
}

export default function App() {
  useEffect(() => {
    startSmoothScroll();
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
