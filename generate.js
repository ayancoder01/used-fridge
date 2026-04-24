const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();
const folders = fs.readdirSync(rootDir).filter(f => fs.lstatSync(path.join(rootDir, f)).isDirectory() && !f.startsWith('.') && f !== 'node_modules');

// Premium color themes
const themes = [
    { name: 'trust-blue',    primary: '#2563eb', primaryDark: '#1d4ed8', secondary: '#059669', accent: '#f59e0b', heroBg: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)', primaryRgb: '37, 99, 235' },
    { name: 'emerald',       primary: '#059669', primaryDark: '#047857', secondary: '#2563eb', accent: '#f59e0b', heroBg: 'linear-gradient(135deg, #ecfdf5 0%, #f8fafc 100%)', primaryRgb: '5, 150, 105' },
    { name: 'pro-orange',    primary: '#ea580c', primaryDark: '#c2410c', secondary: '#059669', accent: '#2563eb', heroBg: 'linear-gradient(135deg, #fff7ed 0%, #f8fafc 100%)', primaryRgb: '234, 88, 12' },
    { name: 'modern-teal',   primary: '#0d9488', primaryDark: '#0f766e', secondary: '#7c3aed', accent: '#f59e0b', heroBg: 'linear-gradient(135deg, #f0fdfa 0%, #f8fafc 100%)', primaryRgb: '13, 148, 136' },
    { name: 'royal-indigo',  primary: '#4f46e5', primaryDark: '#4338ca', secondary: '#059669', accent: '#f59e0b', heroBg: 'linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%)', primaryRgb: '79, 70, 229' },
    { name: 'crimson',       primary: '#dc2626', primaryDark: '#b91c1c', secondary: '#059669', accent: '#f59e0b', heroBg: 'linear-gradient(135deg, #fef2f2 0%, #f8fafc 100%)', primaryRgb: '220, 38, 38' },
    { name: 'amber-gold',    primary: '#d97706', primaryDark: '#b45309', secondary: '#059669', accent: '#2563eb', heroBg: 'linear-gradient(135deg, #fffbeb 0%, #f8fafc 100%)', primaryRgb: '217, 119, 6' },
    { name: 'sky-cyan',      primary: '#0284c7', primaryDark: '#0369a1', secondary: '#059669', accent: '#f59e0b', heroBg: 'linear-gradient(135deg, #e0f2fe 0%, #f8fafc 100%)', primaryRgb: '2, 132, 199' },
];

function getTheme(index) {
    return themes[index % themes.length];
}

let projectCards = '';

folders.forEach((folder, idx) => {
    const detailsPath = path.join(folder, 'details.md');
    if (!fs.existsSync(detailsPath)) return;
    
    console.log(`Generating premium site for: ${folder}`);
    const content = fs.readFileSync(detailsPath, 'utf8');
    
    // ── Data Extraction ──
    const nameMatch = content.match(/#\s*(.*)/);
    const name = nameMatch ? nameMatch[1].trim() : folder.toUpperCase();

    const phoneMatch = content.match(/#\s*contact\s*\n\s*(.*)/i);
    const phone = phoneMatch ? phoneMatch[1].trim() : 'Contact Us';
    const phoneClean = phone.replace(/\s/g, '');
    const whatsapp = phoneClean.startsWith('0') ? '91' + phoneClean.slice(1) : (phoneClean.startsWith('+') ? phoneClean.slice(1) : phoneClean);

    const locationMatch = content.match(/#\s*location\s*\n\s*(.*)/i);
    const address = locationMatch ? locationMatch[1].trim() : 'Bengaluru, Karnataka';

    const reviewMatch = content.match(/#\s*review summary\s*\n\s*([\d.]+)\s*\n\s*\((\d+)\)/i);
    const rating = reviewMatch ? reviewMatch[1] : '4.8';
    const reviews = reviewMatch ? reviewMatch[2] : '50';

    // Get ALL review snippets
    const allSnippets = [...content.matchAll(/"([^"]+)"/g)].map(m => m[1]);
    const reviewSnippet = allSnippets[0] || 'Quality second-hand appliances at the best prices.';

    // Time extraction
    const timeMatch = content.match(/#\s*time\s*\n([\s\S]*?)(?=\n\n|\n#)/i);
    let hours = '';
    if (timeMatch) {
        const lines = timeMatch[1].trim().split('\n');
        if (lines.length > 0) {
            const firstLine = lines[0].trim();
            const timeVal = firstLine.split('\t')[1] || firstLine.split('  ').pop() || '';
            hours = timeVal.trim();
        }
    }

    // Buys used goods check
    const buysUsed = /buys used goods/i.test(content);
    const sameDay = /same.?day delivery/i.test(content);

    const theme = getTheme(idx);

    // ── Assets ──
    const assetDir = path.join(folder, 'asset');
    let images = [];
    let videos = [];
    if (fs.existsSync(assetDir)) {
        const allFiles = fs.readdirSync(assetDir);
        images = allFiles.filter(f => f.match(/\.(jpg|jpeg|png|webp)$/i));
        videos = allFiles.filter(f => f.match(/\.(mp4|webm)$/i));
    }
    const heroImg = images.length > 0 ? `asset/${images[0]}` : '';
    const aboutImg = images.length > 1 ? `asset/${images[1]}` : heroImg;

    // ── Products HTML ──
    const prodImages = images.slice(0, 12);
    const conditions = ['Excellent', 'Good', 'Like New', 'Excellent', 'Good', 'Premium'];
    let productsHtml = '';
    prodImages.forEach((img, i) => {
        const cond = conditions[i % conditions.length];
        productsHtml += `
                <div class="product-card">
                    <div class="product-image">
                        <img src="asset/${img}" alt="${name} - Unit ${i+1}" loading="lazy">
                        <span class="product-tag">${cond}</span>
                    </div>
                    <div class="product-info">
                        <h3>Premium Unit ${i + 1}</h3>
                        <p class="condition"><i class="fas fa-check-circle"></i> ${cond} Condition</p>
                        <p class="price">Price on Enquiry</p>
                        <a href="https://wa.me/${whatsapp}?text=Hi! I'm interested in Unit ${i+1} from ${name}" class="btn btn-outline-alt"><i class="fab fa-whatsapp"></i> Enquire Now</a>
                    </div>
                </div>`;
    });

    // ── Review testimonials ──
    let testimonialsHtml = '';
    allSnippets.slice(0, 3).forEach((snippet, i) => {
        testimonialsHtml += `
                <div class="testimonial-card">
                    <div class="stars">${'★'.repeat(5)}</div>
                    <p>"${snippet}"</p>
                    <span class="reviewer">Happy Customer</span>
                </div>`;
    });

    // ── Full HTML ──
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${name} | Used Refrigerators & Appliance Repair in Bengaluru</title>
    <meta name="description" content="${name} - Buy quality second-hand refrigerators, washing machines & get expert appliance repair services in ${address}. Call ${phone} today!">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <!-- Header -->
    <header id="header">
        <div class="container header-content">
            <div class="logo">
                <i class="fas fa-snowflake"></i>
                <span>${name}</span>
            </div>
            <nav class="nav-menu">
                <ul>
                    <li><a href="#home">Home</a></li>
                    <li><a href="#services">Services</a></li>
                    <li><a href="#products">Products</a></li>
                    <li><a href="#about">About</a></li>
                    <li><a href="#contact">Contact</a></li>
                </ul>
            </nav>
            <div class="header-cta">
                <a href="tel:${phoneClean}" class="btn btn-primary call-btn"><i class="fas fa-phone-alt"></i> Call Now</a>
                <button class="mobile-menu-toggle" aria-label="Toggle menu">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </div>
    </header>

    <!-- Hero -->
    <section id="home" class="hero">
        <div class="container hero-grid">
            <div class="hero-text">
                <span class="badge"><i class="fas fa-shield-alt"></i> Trusted Appliance Dealer</span>
                <h1>Quality <span>Used Appliances</span> & Expert Repairs</h1>
                <p>${reviewSnippet} Serving customers from ${address.split(',').slice(-3).join(',').trim()}.</p>
                <div class="hero-btns">
                    <a href="tel:${phoneClean}" class="btn btn-primary"><i class="fas fa-phone-alt"></i> Call Now</a>
                    <a href="https://wa.me/${whatsapp}?text=Hi! I'd like to enquire about appliances at ${name}" class="btn btn-secondary"><i class="fab fa-whatsapp"></i> WhatsApp</a>
                    <a href="#products" class="btn btn-outline"><i class="fas fa-arrow-right"></i> View Stock</a>
                </div>
            </div>
            <div class="hero-image">
                <div class="image-wrapper">
                    ${heroImg ? `<img src="${heroImg}" alt="${name} - Premium Used Appliances" class="main-img">` : ''}
                    <div class="experience-card">
                        <span class="exp-number">⭐ ${rating}</span>
                        <span class="exp-text">${reviews}+ Reviews</span>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Services -->
    <section id="services" class="services">
        <div class="container">
            <div class="section-header">
                <h2>Our Expert <span>Services</span></h2>
                <p>From buying quality second-hand appliances to professional repairs, we've got you covered.</p>
            </div>
            <div class="services-grid">
                <div class="service-card">
                    <div class="service-icon"><i class="fas fa-snowflake"></i></div>
                    <h3>Used Refrigerators</h3>
                    <p>Wide selection of quality-checked used fridges from top brands at unbeatable prices.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><i class="fas fa-tools"></i></div>
                    <h3>Fridge Repair</h3>
                    <p>Expert diagnosis and repair services for all refrigerator brands and models.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><i class="fas fa-gas-pump"></i></div>
                    <h3>Gas Charging</h3>
                    <p>Professional refrigerant recharging to restore optimal cooling performance.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><i class="fas fa-cog"></i></div>
                    <h3>Compressor Service</h3>
                    <p>Compressor repair and replacement by certified technicians.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- Products -->
    <section id="products" class="products">
        <div class="container">
            <div class="section-header">
                <h2>Available <span>Inventory</span></h2>
                <p>Browse our collection of quality-tested, pre-owned appliances ready for immediate delivery.</p>
            </div>
            <div class="products-grid">
                ${productsHtml}
            </div>
            <div class="center-btn">
                <a href="https://wa.me/${whatsapp}?text=Hi! I'd like to see all available stock at ${name}" class="btn btn-primary"><i class="fab fa-whatsapp"></i> View Full Inventory on WhatsApp</a>
            </div>
        </div>
    </section>

    <!-- About -->
    <section id="about" class="about">
        <div class="container">
            <div class="about-flex">
                <div class="about-image">
                    ${aboutImg ? `<img src="${aboutImg}" alt="About ${name}">` : ''}
                </div>
                <div class="about-text">
                    <h2>About <span>${name}</span></h2>
                    <div class="about-content">
                        <p>${name}, located in ${address}, is your trusted destination for quality pre-owned home appliances and professional repair services in Bengaluru.</p>
                        <p>We are committed to sustainability by extending the life of household appliances while helping you save money. Every unit is thoroughly inspected and tested before sale.</p>
                    </div>
                    <div class="about-stats">
                        <div class="stat-item">
                            <span class="stat-val">${rating}★</span>
                            <span class="stat-lab">Rating</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-val">${reviews}+</span>
                            <span class="stat-lab">Reviews</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-val">${images.length}+</span>
                            <span class="stat-lab">Products</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Why Us -->
    <section class="why-us">
        <div class="container">
            <div class="section-header">
                <h2>Why Choose <span>${name}</span>?</h2>
                <p>Here's what sets us apart from the rest.</p>
            </div>
            <div class="reason-grid">
                <div class="reason-item">
                    <i class="fas fa-bolt"></i>
                    <h4>Same Day Service</h4>
                    <p>Quick turnaround on all repairs and deliveries.</p>
                </div>
                <div class="reason-item">
                    <i class="fas fa-wallet"></i>
                    <h4>Best Prices</h4>
                    <p>Unbeatable prices on quality used appliances.</p>
                </div>
                <div class="reason-item">
                    <i class="fas fa-truck"></i>
                    <h4>Home Delivery</h4>
                    <p>Free delivery and installation at your doorstep.</p>
                </div>
                <div class="reason-item">
                    <i class="fas fa-shield-alt"></i>
                    <h4>Quality Assured</h4>
                    <p>Every unit is inspected and tested before delivery.</p>
                </div>
            </div>
        </div>
    </section>

    ${testimonialsHtml ? `
    <!-- Testimonials -->
    <section class="testimonials">
        <div class="container">
            <div class="section-header">
                <h2>What Our <span>Customers</span> Say</h2>
                <p>Real reviews from satisfied customers.</p>
            </div>
            <div class="testimonials-grid">
                ${testimonialsHtml}
            </div>
        </div>
    </section>` : ''}

    <!-- Contact -->
    <section id="contact" class="contact">
        <div class="container">
            <div class="section-header">
                <h2>Get In <span>Touch</span></h2>
                <p>Visit our store or reach out — we're always happy to help.</p>
            </div>
            <div class="contact-grid">
                <div class="contact-info">
                    <h2>Contact Us</h2>
                    <p>We'd love to hear from you. Reach out via call, WhatsApp, or visit our store.</p>
                    <div class="info-list">
                        <div class="info-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <div>
                                <h4>Our Address</h4>
                                <p>${address}</p>
                            </div>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-phone-alt"></i>
                            <div>
                                <h4>Phone</h4>
                                <a href="tel:${phoneClean}">${phone}</a>
                            </div>
                        </div>
                        <div class="info-item">
                            <i class="fab fa-whatsapp"></i>
                            <div>
                                <h4>WhatsApp</h4>
                                <a href="https://wa.me/${whatsapp}">Chat with us</a>
                            </div>
                        </div>
                        ${hours ? `
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <div>
                                <h4>Hours</h4>
                                <p>${hours}</p>
                            </div>
                        </div>` : ''}
                    </div>
                    <div class="contact-social">
                        <a href="tel:${phoneClean}" class="btn btn-primary full-width"><i class="fas fa-phone-alt"></i> Call Now</a>
                        <br><br>
                        <a href="https://wa.me/${whatsapp}" class="btn btn-secondary full-width"><i class="fab fa-whatsapp"></i> WhatsApp Us</a>
                    </div>
                </div>
                <div class="contact-map">
                    <iframe class="map-placeholder" src="https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed" width="100%" height="100%" style="border:0; min-height:500px;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer>
        <div class="container">
            <p>&copy; ${new Date().getFullYear()} ${name}. All rights reserved.</p>
            ${hours ? `<p class="hours"><i class="fas fa-clock"></i> Open: ${hours}</p>` : ''}
        </div>
    </footer>

    <!-- Floating CTAs -->
    <a href="https://wa.me/${whatsapp}" class="whatsapp-float" aria-label="Chat on WhatsApp"><i class="fab fa-whatsapp"></i></a>
    <a href="tel:${phoneClean}" class="call-float" aria-label="Call Now"><i class="fas fa-phone-alt"></i></a>

    <!-- Mobile Sticky CTA -->
    <div class="mobile-sticky-bar mobile-only">
        <a href="tel:${phoneClean}" class="sticky-call"><i class="fas fa-phone-alt"></i> Call</a>
        <a href="https://wa.me/${whatsapp}" class="sticky-wa"><i class="fab fa-whatsapp"></i> WhatsApp</a>
    </div>

    <script src="script.js"></script>
</body>
</html>`;

    // ── Premium CSS ──
    const css = `/* ═══════════════════════════════════════
   ${name} — Premium Design System
   Theme: ${theme.name}
═══════════════════════════════════════ */

:root {
    --primary: ${theme.primary};
    --primary-dark: ${theme.primaryDark};
    --secondary: ${theme.secondary};
    --accent: ${theme.accent};
    --background: #f8fafc;
    --white: #ffffff;
    --text-main: #1e293b;
    --text-muted: #64748b;
    --border: #e2e8f0;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
    --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
    --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05);
    --shadow-xl: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);
    --radius: 12px;
    --radius-lg: 20px;
    --font-heading: 'Poppins', sans-serif;
    --font-body: 'Inter', sans-serif;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }

body {
    font-family: var(--font-body);
    background-color: var(--background);
    color: var(--text-main);
    line-height: 1.6;
    overflow-x: hidden;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

h1, h2, h3, h4 {
    font-family: var(--font-heading);
    font-weight: 700;
}

h2 span, h1 span { color: var(--primary); }

section { padding: 100px 0; }

.section-header {
    text-align: center;
    margin-bottom: 60px;
    max-width: 700px;
    margin-left: auto;
    margin-right: auto;
}

.section-header h2 {
    font-size: 2.5rem;
    margin-bottom: 20px;
}

.section-header p {
    color: var(--text-muted);
    font-size: 1.1rem;
}

/* ── Buttons ── */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 14px 28px;
    border-radius: var(--radius);
    font-weight: 600;
    transition: all 0.3s ease;
    cursor: pointer;
    text-decoration: none;
    font-size: 1rem;
    border: none;
}

.btn-primary { background-color: var(--primary); color: var(--white); }
.btn-primary:hover { background-color: var(--primary-dark); transform: translateY(-2px); box-shadow: var(--shadow-md); }

.btn-secondary { background-color: #25d366; color: var(--white); }
.btn-secondary:hover { background-color: #1da851; transform: translateY(-2px); }

.btn-outline { background: transparent; border: 2px solid var(--border); color: var(--text-main); }
.btn-outline:hover { background: var(--white); border-color: var(--primary); color: var(--primary); }

.btn-outline-alt { border: 2px solid var(--primary); color: var(--primary); width: 100%; background: transparent; }
.btn-outline-alt:hover { background: var(--primary); color: var(--white); }

.btn-whatsapp { background-color: #25d366; color: var(--white); }
.full-width { width: 100%; }

/* ── Header ── */
header {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 1000;
    padding: 20px 0;
    transition: all 0.3s ease;
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
}

header.scrolled {
    padding: 12px 0;
    box-shadow: var(--shadow-sm);
    background: rgba(255, 255, 255, 0.98);
}

.header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    font-size: 1.3rem;
    font-family: var(--font-heading);
    color: var(--text-main);
}

.logo i { color: var(--primary); font-size: 1.4rem; }
.logo span { color: var(--text-main); }

.nav-menu ul {
    display: flex;
    list-style: none;
    gap: 30px;
}

.nav-menu a {
    text-decoration: none;
    color: var(--text-main);
    font-weight: 500;
    transition: color 0.3s;
    font-size: 0.95rem;
}

.nav-menu a:hover { color: var(--primary); }

.header-cta { display: flex; align-items: center; gap: 15px; }

.mobile-menu-toggle {
    display: none;
    flex-direction: column;
    gap: 5px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 5px;
}

.mobile-menu-toggle span {
    width: 24px;
    height: 2.5px;
    background-color: var(--text-main);
    border-radius: 3px;
    transition: 0.3s;
}

/* ── Hero ── */
.hero {
    padding-top: 160px;
    padding-bottom: 100px;
    background: ${theme.heroBg};
    overflow: hidden;
}

.hero-grid {
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    align-items: center;
    gap: 60px;
}

.badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 18px;
    background: rgba(${theme.primaryRgb}, 0.1);
    color: var(--primary);
    border-radius: 50px;
    font-size: 0.85rem;
    font-weight: 600;
    margin-bottom: 25px;
}

.hero-text h1 {
    font-size: 3.2rem;
    line-height: 1.2;
    margin-bottom: 25px;
    font-weight: 800;
}

.hero-text p {
    font-size: 1.15rem;
    color: var(--text-muted);
    margin-bottom: 40px;
    line-height: 1.7;
}

.hero-btns { display: flex; gap: 15px; flex-wrap: wrap; }

.hero-image { position: relative; }

.image-wrapper { position: relative; z-index: 1; }

.main-img {
    width: 100%;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-xl);
}

.experience-card {
    position: absolute;
    bottom: 30px;
    left: -20px;
    background: var(--white);
    padding: 20px 30px;
    border-radius: 16px;
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
    z-index: 2;
    border-left: 5px solid var(--primary);
    animation: float 3s ease-in-out infinite;
}

@keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
}

.exp-number {
    font-size: 1.8rem;
    font-weight: 700;
    color: var(--primary);
    font-family: var(--font-heading);
}

.exp-text {
    font-size: 0.85rem;
    color: var(--text-muted);
    font-weight: 500;
}

/* ── Services ── */
.services { background: var(--white); }

.services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 30px;
}

.service-card {
    background: var(--background);
    padding: 40px 30px;
    border-radius: var(--radius);
    transition: all 0.4s ease;
    border: 1px solid var(--border);
    text-align: center;
}

.service-card:hover {
    transform: translateY(-10px);
    box-shadow: var(--shadow-lg);
    border-color: var(--primary);
    background: var(--white);
}

.service-icon {
    width: 70px;
    height: 70px;
    background: rgba(${theme.primaryRgb}, 0.1);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    margin: 0 auto 25px;
    transition: all 0.3s;
}

.service-card:hover .service-icon {
    background: var(--primary);
    color: var(--white);
    transform: scale(1.1);
}

.service-card h3 { margin-bottom: 15px; font-size: 1.15rem; }
.service-card p { color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; }

/* ── Products ── */
.products-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
    margin-bottom: 50px;
}

.product-card {
    background: var(--white);
    border-radius: var(--radius);
    overflow: hidden;
    border: 1px solid var(--border);
    transition: all 0.4s ease;
}

.product-card:hover {
    box-shadow: var(--shadow-xl);
    transform: translateY(-5px);
}

.product-image {
    position: relative;
    height: 280px;
    overflow: hidden;
}

.product-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
}

.product-card:hover .product-image img {
    transform: scale(1.08);
}

.product-tag {
    position: absolute;
    top: 15px;
    right: 15px;
    background: var(--secondary);
    color: var(--white);
    padding: 5px 14px;
    border-radius: 6px;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.3px;
}

.product-info { padding: 25px; }
.product-info h3 { margin-bottom: 10px; font-size: 1.15rem; }

.condition {
    color: var(--text-muted);
    font-size: 0.9rem;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 6px;
}

.condition i { color: var(--secondary); }

.price {
    font-weight: 700;
    color: var(--primary);
    font-size: 1.1rem;
    margin-bottom: 20px;
}

.center-btn { text-align: center; }

/* ── About ── */
.about { background: var(--white); }

.about-flex {
    display: flex;
    align-items: center;
    gap: 80px;
}

.about-image { flex: 1; }

.about-image img {
    width: 100%;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
}

.about-text { flex: 1; }

.about-text h2 {
    font-size: 2.2rem;
    margin-bottom: 25px;
}

.about-content p {
    margin-bottom: 20px;
    font-size: 1.05rem;
    color: var(--text-muted);
    line-height: 1.7;
}

.about-stats {
    display: flex;
    gap: 40px;
    margin-top: 30px;
}

.stat-item { display: flex; flex-direction: column; }

.stat-val {
    font-size: 1.8rem;
    font-weight: 700;
    color: var(--primary);
    font-family: var(--font-heading);
}

.stat-lab { color: var(--text-muted); font-weight: 500; font-size: 0.9rem; }

/* ── Why Us ── */
.why-us { background: var(--background); }

.reason-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 30px;
}

.reason-item {
    text-align: center;
    padding: 40px 25px;
    background: var(--white);
    border-radius: var(--radius);
    border: 1px solid var(--border);
    transition: all 0.3s ease;
}

.reason-item:hover {
    transform: translateY(-8px);
    box-shadow: var(--shadow-lg);
    border-color: var(--primary);
}

.reason-item i {
    font-size: 2.2rem;
    color: var(--primary);
    margin-bottom: 20px;
    display: block;
}

.reason-item h4 { margin-bottom: 10px; font-size: 1.1rem; }
.reason-item p { color: var(--text-muted); font-size: 0.9rem; }

/* ── Testimonials ── */
.testimonials { background: var(--white); }

.testimonials-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
}

.testimonial-card {
    background: var(--background);
    padding: 35px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    transition: all 0.3s;
}

.testimonial-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-5px);
}

.testimonial-card .stars {
    color: #f59e0b;
    font-size: 1.1rem;
    margin-bottom: 15px;
    letter-spacing: 2px;
}

.testimonial-card p {
    font-style: italic;
    color: var(--text-muted);
    font-size: 1rem;
    margin-bottom: 15px;
    line-height: 1.6;
}

.testimonial-card .reviewer {
    font-weight: 600;
    color: var(--text-main);
    font-size: 0.9rem;
}

/* ── Contact ── */
.contact { background: #f1f5f9; }

.contact-grid {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 0;
    background: var(--white);
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: var(--shadow-xl);
}

.contact-info { padding: 60px; }
.contact-info > h2 { margin-bottom: 15px; font-size: 1.8rem; }
.contact-info > p { color: var(--text-muted); margin-bottom: 10px; }

.info-list { margin: 35px 0; }

.info-item {
    display: flex;
    gap: 18px;
    margin-bottom: 28px;
    align-items: flex-start;
}

.info-item i {
    width: 48px;
    height: 48px;
    min-width: 48px;
    background: rgba(${theme.primaryRgb}, 0.1);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
}

.info-item h4 { font-size: 0.95rem; margin-bottom: 4px; }
.info-item a, .info-item p { color: var(--text-muted); text-decoration: none; font-size: 0.95rem; }
.info-item a:hover { color: var(--primary); }

.contact-social { margin-top: 25px; }
.contact-map { width: 100%; }
.map-placeholder { height: 100%; min-height: 500px; }

/* ── Footer ── */
footer {
    background: var(--white);
    padding: 40px 0;
    text-align: center;
    border-top: 1px solid var(--border);
}

footer p { color: var(--text-muted); font-size: 0.9rem; }
.hours { margin-top: 10px; font-size: 0.85rem; color: var(--text-muted); }

/* ── Floating CTAs ── */
.whatsapp-float {
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 60px;
    height: 60px;
    background-color: #25d366;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 30px;
    box-shadow: 0 4px 15px rgba(37, 211, 102, 0.4);
    z-index: 1000;
    transition: all 0.3s;
    text-decoration: none;
    animation: pulse-wa 2s infinite;
}

@keyframes pulse-wa {
    0% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.5); }
    70% { box-shadow: 0 0 0 15px rgba(37, 211, 102, 0); }
    100% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0); }
}

.whatsapp-float:hover { transform: scale(1.1); }

.call-float {
    position: fixed;
    bottom: 100px;
    right: 30px;
    width: 60px;
    height: 60px;
    background-color: var(--primary);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    transition: all 0.3s;
    text-decoration: none;
}

.call-float:hover { transform: scale(1.1); }

/* ── Mobile Sticky Bar ── */
.mobile-sticky-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    z-index: 999;
    background: var(--white);
    border-top: 1px solid var(--border);
    box-shadow: 0 -4px 12px rgba(0,0,0,0.08);
}

.mobile-sticky-bar a {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px;
    text-decoration: none;
    font-weight: 700;
    font-size: 0.95rem;
}

.sticky-call { background: var(--primary); color: var(--white); }
.sticky-wa { background: #25d366; color: var(--white); }

/* ── Animations ── */
@keyframes fadeInUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
}

/* ── Responsive ── */
@media (max-width: 992px) {
    .hero-grid, .contact-grid { grid-template-columns: 1fr; }
    .about-flex { flex-direction: column-reverse; gap: 40px; }
    .hero-text { text-align: center; }
    .hero-btns { justify-content: center; }
    .hero-text h1 { font-size: 2.5rem; }
    .hero-image { order: -1; }
    .experience-card { left: 20px; }
    .contact-info { padding: 40px 30px; }
}

@media (max-width: 768px) {
    .nav-menu { display: none; }
    .mobile-menu-toggle { display: flex; }
    .call-btn { display: none; }
    .section-header h2 { font-size: 1.8rem; }
    .hero { padding-top: 120px; padding-bottom: 60px; }
    .hero-text h1 { font-size: 2rem; }
    .hero-btns .btn { padding: 12px 20px; font-size: 0.9rem; }
    .about-stats { gap: 20px; }
    .stat-val { font-size: 1.4rem; }
    .products-grid { grid-template-columns: 1fr 1fr; gap: 15px; }
    .product-image { height: 180px; }
    .product-info { padding: 15px; }
    .product-info h3 { font-size: 1rem; }
    .whatsapp-float, .call-float { bottom: 80px; }
    .call-float { bottom: 150px; }
    section { padding: 60px 0; }
}

@media (max-width: 480px) {
    .products-grid { grid-template-columns: 1fr; }
    .hero-btns { flex-direction: column; }
    .hero-btns .btn { width: 100%; }
}

@media (min-width: 769px) {
    .mobile-only { display: none !important; }
    .mobile-sticky-bar { display: none !important; }
}
`;

    // ── Script ──
    const script = `document.addEventListener('DOMContentLoaded', () => {

    // Sticky Header
    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    // Mobile Menu
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    let menuOpen = false;

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuOpen = !menuOpen;
            if (menuOpen) {
                navMenu.style.display = 'block';
                navMenu.style.position = 'absolute';
                navMenu.style.top = '100%';
                navMenu.style.left = '0';
                navMenu.style.right = '0';
                navMenu.style.background = 'white';
                navMenu.style.padding = '20px 30px';
                navMenu.style.boxShadow = '0 10px 20px rgba(0,0,0,0.08)';
                navMenu.style.borderTop = '1px solid #e2e8f0';
                const ul = navMenu.querySelector('ul');
                if (ul) {
                    ul.style.flexDirection = 'column';
                    ul.style.gap = '15px';
                }
            } else {
                navMenu.style.display = '';
            }
        });
    }

    // Intersection Observer — Fade In
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.service-card, .product-card, .reason-item, .testimonial-card, .about-flex, .contact-grid').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        observer.observe(el);
    });

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
                if (menuOpen) {
                    navMenu.style.display = '';
                    menuOpen = false;
                }
            }
        });
    });

});`;

    fs.writeFileSync(path.join(folder, 'index.html'), html);
    fs.writeFileSync(path.join(folder, 'style.css'), css);
    fs.writeFileSync(path.join(folder, 'script.js'), script);

    // Build project card for the directory index
    projectCards += `
        <div class="project-card">
            <div class="project-img"><img src="${folder}/${heroImg}" alt="${name}"></div>
            <div class="project-info">
                <div class="card-badge">${rating} ★ (${reviews})</div>
                <h3>${name}</h3>
                <p>${address.substring(0, 70)}...</p>
                <a href="${folder}/index.html" class="btn btn-accent" style="width: 100%;">View Site</a>
            </div>
        </div>`;
});

// ── Main Index Page ──
const mainIndexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Second Hand Appliance Stores | Bengaluru Network</title>
    <meta name="description" content="Browse our network of trusted second-hand appliance stores across Bengaluru. Quality used refrigerators, washing machines & expert repair services.">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg: #0a0a0a;
            --card-bg: #141414;
            --accent: #2563eb;
            --text-main: #ffffff;
            --text-dim: #a0a0a0;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { 
            font-family: 'Inter', sans-serif; 
            background: var(--bg); 
            color: var(--text-main); 
            padding: 80px 20px;
            background-image: radial-gradient(circle at 50% 0%, #1a1a2e 0%, #0a0a0a 70%);
            min-height: 100vh;
        }

        .container { max-width: 1300px; margin: 0 auto; }

        header { text-align: center; margin-bottom: 80px; position: relative; }
        
        .badge {
            display: inline-block;
            padding: 10px 24px;
            background: rgba(37, 99, 235, 0.1);
            border: 1px solid rgba(37, 99, 235, 0.3);
            border-radius: 50px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2.5px;
            margin-bottom: 30px;
            color: var(--accent);
        }

        h1 { 
            font-size: 72px; 
            font-weight: 900; 
            letter-spacing: -3px; 
            line-height: 1;
            text-transform: uppercase;
            margin-bottom: 20px;
        }
        h1 span { display: block; color: var(--text-dim); font-size: 52px; margin-top: 5px; }
        
        .subtitle { color: var(--text-dim); font-size: 1.1rem; max-width: 600px; margin: 0 auto; }

        .grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); 
            gap: 35px; 
        }

        .project-card { 
            background: var(--card-bg); 
            border: 1px solid rgba(255,255,255,0.06); 
            border-radius: 16px;
            overflow: hidden; 
            transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
            position: relative;
        }
        .project-card:hover { 
            transform: translateY(-12px); 
            border-color: rgba(255,255,255,0.15);
            box-shadow: 0 30px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1);
        }

        .project-img { 
            height: 260px; 
            overflow: hidden; 
            background: #1a1a1a;
            position: relative;
        }
        .project-img::after {
            content: '';
            position: absolute;
            bottom: 0; left: 0; width: 100%; height: 50%;
            background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
        }
        .project-img img { 
            width: 100%; height: 100%; 
            object-fit: cover; 
            transition: transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .project-card:hover .project-img img { transform: scale(1.08); }

        .project-info { padding: 30px 35px 35px; }
        
        .card-badge {
            display: inline-block;
            padding: 5px 12px;
            background: rgba(37, 99, 235, 0.15);
            color: var(--accent);
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 700;
            margin-bottom: 15px;
        }

        .project-info h3 { 
            font-size: 22px; 
            font-weight: 800; 
            margin-bottom: 10px; 
            letter-spacing: -0.5px;
            line-height: 1.3;
        }
        .project-info p { 
            font-size: 14px; 
            color: var(--text-dim); 
            margin-bottom: 25px; 
            line-height: 1.5; 
        }

        .btn { 
            display: inline-flex; align-items: center; justify-content: center; 
            padding: 16px 28px; 
            background: var(--text-main); color: var(--bg); 
            text-decoration: none; border-radius: 10px; 
            font-weight: 800; text-transform: uppercase; 
            font-size: 12px; letter-spacing: 0.8px;
            width: 100%; transition: all 0.3s;
        }
        .btn:hover { background: var(--accent); color: white; transform: translateY(-2px); }

        footer { 
            text-align: center; 
            margin-top: 100px; 
            padding: 40px 0; 
            border-top: 1px solid rgba(255,255,255,0.06);
            color: var(--text-dim);
            font-size: 0.9rem;
        }

        @media (max-width: 768px) {
            h1 { font-size: 42px; }
            h1 span { font-size: 28px; }
            .grid { grid-template-columns: 1fr; }
            body { padding: 50px 15px; }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <span class="badge">Appliance Network</span>
            <h1>Second Hand <span>Appliance Stores</span></h1>
            <p class="subtitle">Trusted network of used appliance dealers across Bengaluru</p>
        </header>
        <div class="grid">
            ${projectCards}
        </div>
        <footer>
            <p>&copy; ${new Date().getFullYear()} Second Hand Appliance Stores — Bengaluru Network</p>
        </footer>
    </div>
</body>
</html>`;

fs.writeFileSync('index.html', mainIndexHtml);
console.log('✅ Premium Grexa-Style Generation Complete!');
