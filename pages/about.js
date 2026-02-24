import DashboardLayout from './DashboardLayout'
import { HiOutlineRocketLaunch, HiOutlineShieldCheck, HiOutlineLightBulb, HiOutlineGlobeAlt } from 'react-icons/hi2'

export default function AboutPage() {

  return (
    <DashboardLayout>
      <div className="about-container">
        {/* Hero Section */}
        <section className="about-hero">
          <div className="hero-badge">Մեր Պատմությունը</div>
          <h1>
            ShopAdmin. Ապագայի Առևտրի <span className="gradient-text">Ճարտարապետը</span>
          </h1>
          <p className="hero-subtitle">Մենք չենք ստեղծում պարզապես կայք, մենք կառուցում ենք էկոհամակարգ, որտեղ առևտուրը չունի սահմաններ:</p>
        </section>

        {/* Features Grid */}
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <HiOutlineRocketLaunch size={30} />
            </div>
            <h3>Արագություն</h3>
            <p>Մեր տեխնոլոգիան թույլ է տալիս կատարել գնումներ և կառավարել ապրանքները վայրկյանների ընթացքում:</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <HiOutlineShieldCheck size={30} />
            </div>
            <h3>Անվտանգություն</h3>
            <p>Ձեր տվյալները և գործարքները պաշտպանված են բազմաշերտ ծածկագրման համակարգերով:</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <HiOutlineLightBulb size={30} />
            </div>
            <h3>Ինովացիա</h3>
            <p>Մենք մշտապես ներդնում ենք նորագույն լուծումներ՝ ձեր փորձառությունը բարելավելու համար:</p>
          </div>
        </div>

        {/* Mission Section */}
        <section className="mission-section">
          <div className="mission-content">
            <h2>
              Մեր <span className="gradient-text">Առաքելությունը</span>
            </h2>
            <p>
              ShopAdmin-ը հիմնադրվել է 2024 թվականին՝ նպատակ ունենալով դառնալ կամուրջ վաճառողի և գնորդի միջև: Մենք հավատում ենք, որ օնլայն առևտուրը
              պետք է լինի թափանցիկ, հասանելի և հաճելի բոլորի համար:
            </p>
            <div className="stats-row">
              <div className="stat-item">
                <span>24/7</span>
                <p>Աջակցություն</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        .about-container {
          width: 100%;
          margin: 0 auto;
          padding: 60px 20px;
          color: #e2e8f0; /* Մի փոքր ավելի մեղմ սպիտակ */
          font-family: 'Inter', sans-serif;
          background: #020617; /* Շատ մուգ կապույտ/սև ֆոն */
        }

        .about-hero {
          text-align: center;
          margin-bottom: 80px;
        }

        .hero-badge {
          display: inline-block;
          background: rgba(79, 70, 229, 0.15); /* Մուգ ինդիգո */
          color: #818cf8; /* Ավելի մուգ կապույտ */
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 20px;
          border: 1px solid rgba(99, 102, 241, 0.3);
        }

        h1 {
          font-size: 48px;
          line-height: 1.2;
          margin-bottom: 20px;
          color: #f8fafc;
        }

        .gradient-text {
          /* Ավելի մուգ և հարուստ գրադիենտ */
          background: linear-gradient(90deg, #6366f1, #4338ca);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 18px;
          color: #64748b; /* Մուգ մոխրագույն */
          max-width: 600px;
          margin: 0 auto;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
          margin-bottom: 100px;
        }

        .feature-card {
          /* Ավելի մուգ քարտեր */
          background: rgba(15, 23, 42, 0.8);
          padding: 40px;
          border-radius: 24px;
          border: 1px solid rgba(51, 65, 85, 0.5);
          transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .feature-card:hover {
          transform: translateY(-10px);
          background: rgba(30, 41, 59, 0.9);
          border-color: rgba(99, 102, 241, 0.4);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
        }

        .feature-icon {
          color: #6366f1; /* Indigo icon */
          margin-bottom: 20px;
        }

        .feature-card h3 {
          font-size: 20px;
          margin-bottom: 15px;
          color: #f1f5f9;
        }

        .feature-card p {
          color: #94a3b8;
          font-size: 15px;
          line-height: 1.6;
        }

        .mission-section {
          /* Մուգ գրադիենտ ֆոնի համար */
          background: linear-gradient(135deg, rgba(30, 27, 75, 0.4) 0%, rgba(15, 23, 42, 0.4) 100%);
          padding: 60px;
          border-radius: 30px;
          text-align: center;
          border: 1px solid rgba(51, 65, 85, 0.3);
        }

        .mission-content h2 {
          font-size: 32px;
          margin-bottom: 25px;
          color: #f8fafc;
        }

        .mission-content p {
          font-size: 17px;
          color: #94a3b8;
          line-height: 1.8;
          max-width: 800px;
          margin: 0 auto 40px;
        }

        .stats-row {
          display: flex;
          justify-content: center;
          gap: 60px;
          flex-wrap: wrap;
        }

        .stat-item span {
          display: block;
          font-size: 36px;
          font-weight: 800;
          color: #818cf8; /* Մուգ ինդիգո թվերի համար */
        }

        .stat-item p {
          margin: 0;
          font-size: 14px;
          color: #475569;
        }

        @media (max-width: 768px) {
          h1 {
            font-size: 32px;
          }
          .mission-section {
            padding: 40px 20px;
          }
          .stats-row {
            gap: 30px;
          }
        }
      `}</style>
    </DashboardLayout>
  )
}
