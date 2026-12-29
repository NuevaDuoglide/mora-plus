import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { FoundationHome, ScenarioPreview } from '../features/demo/Foundation';
import { Customer } from '../features/customer/Customer';
import { CustomerSessionProvider } from '../features/customer/session';
import { Operations } from '../features/operations/Operations';
import { Technician } from '../features/operations/Technician';
import { lazy, Suspense, useEffect, useRef } from 'react';

const CustomerSimulator = lazy(() =>
  import('../features/customer/CustomerSimulator').then((module) => ({
    default: module.CustomerSimulator,
  })),
);
const Business = lazy(() =>
  import('../features/business/Business').then((module) => ({
    default: module.Business,
  })),
);
const Economics = lazy(() =>
  import('../features/business/Economics').then((module) => ({
    default: module.Economics,
  })),
);
const Audit = lazy(() =>
  import('../features/business/Audit').then((module) => ({
    default: module.Audit,
  })),
);

const Observed = lazy(() =>
  import('../features/observed/Observed').then((module) => ({
    default: module.Observed,
  })),
);

export function App() {
  const location = useLocation();
  const simulator = location.pathname === '/demo';
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    if (previousPath.current !== location.pathname) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
      previousPath.current = location.pathname;
    }
  }, [location.pathname]);
  return (
    <CustomerSessionProvider>
      <a
        className="skip"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Lewati ke konten
      </a>
      {!simulator && (
        <header className="top">
          <div className="shell top-inner">
            <Link className="brand" to="/" aria-label="Mora+ beranda">
              <img src="/mora-plus-mark.svg" alt="" width="32" height="32" />
              Mora+
            </Link>
            <nav aria-label="Navigasi utama">
              <NavLink to="/" end>
                Beranda
              </NavLink>
              <NavLink to="/demo">Simulasi</NavLink>
              <NavLink to="/customer">Pelanggan</NavLink>
              <NavLink to="/ops">Operasi</NavLink>
              <NavLink to="/business">Dampak</NavLink>
              <NavLink to="/observed">Observasi publik</NavLink>
            </nav>
          </div>
        </header>
      )}
      <main
        className={simulator ? 'sim-main' : 'shell stack'}
        id="main-content"
        tabIndex={-1}
        ref={main}
      >
        {!simulator && (
          <p className="disclosure">
            Mora+ · Prototipe hackathon · Bukan layanan resmi MyRepublic
          </p>
        )}
        <Suspense fallback={<p role="status">Memuat tampilan…</p>}>
          <Routes>
            <Route path="/" element={<FoundationHome />} />
            <Route path="/demo" element={<CustomerSimulator />} />
            <Route
              path="/demo/s1"
              element={<ScenarioPreview scenario="S1" />}
            />
            <Route
              path="/demo/s2"
              element={<ScenarioPreview scenario="S2" />}
            />
            <Route
              path="/demo/s3"
              element={<ScenarioPreview scenario="S3" />}
            />
            <Route path="/customer" element={<Customer />} />
            <Route path="/customer/chat" element={<Customer />} />
            <Route path="/customer/case/:episodeId" element={<Customer />} />
            <Route path="/ops" element={<Operations />} />
            <Route path="/ops/incidents/:incidentId" element={<Operations />} />
            <Route path="/ops/handoffs" element={<Operations />} />
            <Route path="/technician" element={<Technician />} />
            <Route
              path="/technician/work-order/:orderId"
              element={<Technician />}
            />
            <Route path="/business" element={<Business />} />
            <Route path="/business/economics" element={<Economics />} />
            <Route path="/audit" element={<Audit />} />
            <Route path="/observed" element={<Observed />} />
            <Route
              path="*"
              element={
                <div className="stack">
                  <h1>Halaman tidak ditemukan</h1>
                  <Link to="/">Kembali ke beranda</Link>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </main>
    </CustomerSessionProvider>
  );
}
