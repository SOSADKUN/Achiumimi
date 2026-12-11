import './BrandHome.css';

export default function Home() {
  return (
    <section className="brand-home">
      <div className="brand-home-glow" aria-hidden="true" />

      <div className="brand-home-content">
        <h1>
          Achiumimi<span>.</span>
        </h1>

        <p className="brand-slogan-cn" lang="zh-Hans">
          小 但足矣
        </p>

        <p className="brand-slogan-en" lang="en">
          Little, but enough
        </p>
      </div>
    </section>
  );
}