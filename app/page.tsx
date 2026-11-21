import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  PackageCheck,
  QrCode,
  ScanLine,
  Send,
  Sparkles,
} from "lucide-react";

const steps = [
  { n: "01", icon: QrCode, title: "Label the shelf", body: "Print a QR label for every supply point — from lobby towels to printer paper." },
  { n: "02", icon: ScanLine, title: "Scan when it’s low", body: "Staff open the item instantly, confirm a quantity, and send the request. No app or login." },
  { n: "03", icon: PackageCheck, title: "Close the loop", body: "Managers review one inbox, group by supplier, and track what was ordered and received." },
];

export default function Home() {
  return (
    <main className="landing">
      <nav className="landing-nav" aria-label="Primary navigation">
        <Link href="/" className="wordmark" aria-label="ScanStock home">
          <span className="wordmark-icon"><ScanLine size={20} strokeWidth={2.4} /></span>
          <span>ScanStock</span>
        </Link>
        <div className="landing-nav-actions">
          <a className="nav-text-link" href="#how-it-works">How it works</a>
          <Link className="nav-demo-link" href="/dashboard">
            Manager demo <ArrowRight size={15} />
          </Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <div className="landing-kicker"><span className="kicker-dot" /> Restocking, without the clipboard</div>
          <h1>See it running low.<br /><em>Scan it. Done.</em></h1>
          <p className="landing-subhead">
            Turn every supply shelf into a one-tap restock request. Your team scans.
            You get one calm, organized inbox.
          </p>
          <div className="landing-ctas">
            <Link className="cta cta-primary" href="/scan/paper-towels-lobby">
              <ScanLine size={18} /> Try a staff scan <ArrowRight size={17} />
            </Link>
            <Link className="cta cta-secondary" href="/dashboard">Open manager demo</Link>
          </div>
          <div className="landing-trust" aria-label="Product benefits">
            <span><Check size={15} /> No app to install</span>
            <span><Check size={15} /> Works with any phone</span>
            <span><Check size={15} /> Interactive demo</span>
          </div>
        </div>

        <div className="product-stage" aria-label="ScanStock product preview">
          <div className="stage-orbit orbit-one" />
          <div className="stage-orbit orbit-two" />
          <div className="shelf-label">
            <div className="shelf-label-head">
              <span className="mini-brand"><ScanLine size={13} /> ScanStock</span>
              <span className="shelf-location">Lobby closet</span>
            </div>
            <div className="shelf-label-body">
              <div className="faux-qr" aria-hidden="true">
                <i /><i /><i /><i /><i /><i /><i /><i /><i />
              </div>
              <div>
                <p>Running low?</p>
                <h2>Paper towels</h2>
                <span>Scan to restock</span>
              </div>
            </div>
          </div>

          <div className="phone-preview">
            <div className="phone-bar"><span /><span className="phone-pill" /><span /></div>
            <div className="phone-content">
              <div className="phone-check"><CheckCircle2 size={22} /></div>
              <p className="phone-eyebrow">THE JUNIPER HOTEL</p>
              <h2>Paper towels</h2>
              <p className="phone-muted">Lobby supply closet</p>
              <div className="phone-quantity"><span>Restock quantity</span><b>− &nbsp; 4 cases &nbsp; +</b></div>
              <div className="phone-action">Request restock <Send size={14} /></div>
            </div>
          </div>

          <div className="inbox-preview">
            <div className="inbox-top">
              <div><span className="inbox-eyebrow">REQUEST INBOX</span><h2>Needs attention</h2></div>
              <span className="live-badge"><i /> Live</span>
            </div>
            <div className="request-line urgent">
              <div className="request-icon">TB</div>
              <div><b>55 gal trash bags</b><span>Kitchen storage · 2m ago</span></div>
              <strong>Out</strong>
            </div>
            <div className="request-line">
              <div className="request-icon soap">HS</div>
              <div><b>Hand soap</b><span>Floor 2 · 18m ago</span></div>
              <strong>Low</strong>
            </div>
            <div className="request-line">
              <div className="request-icon paper">PP</div>
              <div><b>Printer paper</b><span>Copy room · Today</span></div>
              <strong>Open</strong>
            </div>
          </div>

          <div className="time-chip"><Clock3 size={15} /><span><b>One quick scan</b><small>from shelf to inbox</small></span></div>
        </div>
      </section>

      <section className="landing-strip" aria-label="Designed for operations teams">
        <span>Built for the teams that keep places running</span>
        <div><b>HOTELS</b><i />OFFICES<i />FACILITIES<i />HOUSEKEEPING</div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <p><Sparkles size={15} /> A simpler restock loop</p>
          <h2>From “we’re almost out”<br />to handled.</h2>
          <span>Keep the process obvious for staff and organized for managers.</span>
        </div>
        <div className="workflow-grid">
          {steps.map(({ n, icon: Icon, title, body }) => (
            <article className="workflow-card" key={n}>
              <span className="workflow-number">{n}</span>
              <div className="workflow-icon"><Icon size={24} /></div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-panel">
        <div>
          <p className="closing-kicker">READY TO TAKE A LOOK?</p>
          <h2>A calmer way to keep<br />every shelf stocked.</h2>
        </div>
        <div className="closing-actions">
          <Link className="cta cta-light" href="/scan/paper-towels-lobby">Try the scan flow <ArrowRight size={17} /></Link>
          <Link className="closing-text-link" href="/dashboard">Explore the manager view</Link>
        </div>
      </section>

      <footer className="landing-footer">
        <Link href="/" className="wordmark"><span className="wordmark-icon"><ScanLine size={18} /></span><span>ScanStock</span></Link>
        <p>Interactive product demo. Supplier orders are recorded, not transmitted.</p>
      </footer>
    </main>
  );
}
