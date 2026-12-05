import { db } from './db.js';
import { hashPassword } from './auth.js';

export function seedDatabase() {
  seedStoreSettings();
  seedAdminUser();
  seedProducts();
  seedServices();
  seedSampleTicketsAndInquiries();
}

function seedStoreSettings() {
  const defaults = {
    shop_name: 'Shree Ram Mobile Shop',
    shop_name_hindi: 'श्री राम मोबाईल शॉप',
    subtitle: 'Grahak Seva Kendra, Mobile Store & Chip-Level Repairing Center',
    tagline: 'Aapka Apna Bharosemand Mobile Store, Repairing Lab Aur Digital Seva Kendra',
    proprietor: 'Anshu Gupta',
    address: 'Nawa Bazar, Palamu, Jharkhand – 822113',
    phone: '+91 9693963548',
    whatsapp: '919693963548',
    email: 'shreerammobile507@gmail.com',
    opening_hours: 'Monday – Sunday | 9:00 AM – 9:00 PM',
    announcement_banner: '🎉 Airtel 5G Plus MNP Kendra: Port Any SIM Without Changing Number | Instant AEPS Cash Withdrawal & Chip-Level Repair Lab Open Daily 9 AM – 9 PM!',
    hero_badge: 'Nawa Bazar, Palamu • Trusted Since Day 1',
  };

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)'
  );
  for (const [key, value] of Object.entries(defaults)) {
    insertSetting.run(key, value);
  }
}

function seedAdminUser() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count;
  if (count === 0) {
    const defaultPass = process.env.ADMIN_PASSWORD || 'ShreeRam@2026';
    db.prepare(
      'INSERT INTO admin_users (username, display_name, password_hash) VALUES (?, ?, ?)'
    ).run('admin', 'Anshu Gupta (Proprietor)', hashPassword(defaultPass));
  }
}

function seedProducts() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (count > 0) return;

  const products = [
    // --- SMARTPHONES: VIVO ---
    { name: 'Vivo V50 5G', brand: 'Vivo', category: 'smartphone', subcategory: '5G Smartphone', price: 34999, mrp: 39999, stock_status: 'In Stock', stock_qty: 6, specs: '8GB/256GB • ZEISS 50MP Camera • 6000mAh 90W', badge: 'New Arrival', featured: 1 },
    { name: 'Vivo V27 Pro 5G', brand: 'Vivo', category: 'smartphone', subcategory: '5G Smartphone', price: 32999, mrp: 37999, stock_status: 'In Stock', stock_qty: 4, specs: '8GB/128GB • 3D Curved AMOLED • Aura Light OIS', badge: 'Best Seller', featured: 1 },
    { name: 'Vivo V20', brand: 'Vivo', category: 'smartphone', subcategory: '4G Smartphone', price: 21990, mrp: 24990, stock_status: 'In Stock', stock_qty: 3, specs: '8GB/128GB • 44MP Eye Autofocus • Ultra Slim', badge: '', featured: 0 },
    { name: 'Vivo T4x 5G', brand: 'Vivo', category: 'smartphone', subcategory: '5G Smartphone', price: 13999, mrp: 17999, stock_status: 'In Stock', stock_qty: 12, specs: '6GB/128GB • Dimensity 7300 5G • 6500mAh Battery', badge: 'Value 5G', featured: 1 },
    { name: 'Vivo T3x 5G', brand: 'Vivo', category: 'smartphone', subcategory: '5G Smartphone', price: 12999, mrp: 16499, stock_status: 'In Stock', stock_qty: 9, specs: '6GB/128GB • Snapdragon 6 Gen 1 • 6000mAh 44W', badge: 'Popular', featured: 0 },
    { name: 'Vivo Y200e 5G', brand: 'Vivo', category: 'smartphone', subcategory: '5G Smartphone', price: 18999, mrp: 22999, stock_status: 'In Stock', stock_qty: 7, specs: '8GB/128GB • Eco-Fiber Leather • 120Hz AMOLED', badge: '', featured: 0 },
    { name: 'Vivo Y31', brand: 'Vivo', category: 'smartphone', subcategory: '5G Smartphone', price: 14999, mrp: 17999, stock_status: 'In Stock', stock_qty: 8, specs: '6GB/128GB • 50MP AI Camera • 5000mAh Fast Charge', badge: '', featured: 0 },
    { name: 'Vivo Y19s', brand: 'Vivo', category: 'smartphone', subcategory: '4G Smartphone', price: 10999, mrp: 13999, stock_status: 'In Stock', stock_qty: 10, specs: '6GB/128GB • 5500mAh Battery • IP64 Splash Resistant', badge: 'Budget Pick', featured: 0 },

    // --- SMARTPHONES: OPPO ---
    { name: 'Oppo K13x 5G', brand: 'Oppo', category: 'smartphone', subcategory: '5G Smartphone', price: 14999, mrp: 17999, stock_status: 'In Stock', stock_qty: 8, specs: '6GB/128GB • 360° Damage-Proof Armour • 45W SuperVOOC', badge: 'Tough 5G', featured: 1 },
    { name: 'Oppo A-Series (A3x / A5 Pro)', brand: 'Oppo', category: 'smartphone', subcategory: '5G Smartphone', price: 12499, mrp: 15999, stock_status: 'In Stock', stock_qty: 11, specs: '4GB/128GB • Military-Grade Shock Resistance • 5100mAh', badge: 'Durable', featured: 0 },

    // --- SMARTPHONES: REDMI ---
    { name: 'Redmi Note 13 5G', brand: 'Redmi', category: 'smartphone', subcategory: '5G Smartphone', price: 15999, mrp: 20999, stock_status: 'In Stock', stock_qty: 9, specs: '6GB/128GB • 108MP Pro Camera • 120Hz AMOLED', badge: 'Best Seller', featured: 1 },
    { name: 'Redmi A4 5G', brand: 'Redmi', category: 'smartphone', subcategory: '5G Smartphone', price: 8499, mrp: 10999, stock_status: 'In Stock', stock_qty: 15, specs: '4GB/64GB • Snapdragon 4s Gen 2 • 120Hz 6.88" Display', badge: '5G Under 9K', featured: 1 },
    { name: 'Redmi A5', brand: 'Redmi', category: 'smartphone', subcategory: '4G Smartphone', price: 6999, mrp: 8999, stock_status: 'In Stock', stock_qty: 14, specs: '4GB/64GB • 5200mAh Battery • 32MP AI Dual Camera', badge: 'Budget King', featured: 0 },
    { name: 'Redmi 14C 5G', brand: 'Redmi', category: 'smartphone', subcategory: '5G Smartphone', price: 9999, mrp: 12999, stock_status: 'In Stock', stock_qty: 10, specs: '4GB/128GB • Starlight Design • 5160mAh Battery', badge: '', featured: 0 },
    { name: 'Redmi 15C', brand: 'Redmi', category: 'smartphone', subcategory: '4G Smartphone', price: 9499, mrp: 11999, stock_status: 'In Stock', stock_qty: 8, specs: '6GB/128GB • 6.88" Smooth Display • 50MP AI Camera', badge: 'New', featured: 0 },

    // --- SMARTPHONES: POCO ---
    { name: 'POCO C71', brand: 'POCO', category: 'smartphone', subcategory: '4G Smartphone', price: 6799, mrp: 8999, stock_status: 'In Stock', stock_qty: 12, specs: '4GB/64GB • 120Hz Display • 5200mAh Battery', badge: 'Student Pick', featured: 0 },
    { name: 'POCO C75 5G', brand: 'POCO', category: 'smartphone', subcategory: '5G Smartphone', price: 8499, mrp: 10999, stock_status: 'In Stock', stock_qty: 10, specs: '4GB/64GB • Sony 50MP Camera • Snapdragon 4s Gen 2', badge: 'Hot Deal', featured: 1 },
    { name: 'POCO M7 5G', brand: 'POCO', category: 'smartphone', subcategory: '5G Smartphone', price: 10499, mrp: 13999, stock_status: 'In Stock', stock_qty: 9, specs: '6GB/128GB • 120Hz HD+ Display • 5160mAh Fast Charge', badge: 'Fast 5G', featured: 0 },

    // --- SMARTPHONES: REALME ---
    { name: 'Realme P1 5G', brand: 'Realme', category: 'smartphone', subcategory: '5G Smartphone', price: 14999, mrp: 19999, stock_status: 'In Stock', stock_qty: 7, specs: '6GB/128GB • 120Hz AMOLED • Dimensity 7050 5G', badge: 'AMOLED 5G', featured: 0 },
    { name: 'Realme P3 5G', brand: 'Realme', category: 'smartphone', subcategory: '5G Smartphone', price: 16999, mrp: 20999, stock_status: 'In Stock', stock_qty: 8, specs: '6GB/128GB • 6000mAh Titan Battery • IP69 Waterproof', badge: 'New Arrival', featured: 1 },
    { name: 'Realme GT 6 5G', brand: 'Realme', category: 'smartphone', subcategory: '5G Smartphone', price: 35999, mrp: 43999, stock_status: 'Low Stock', stock_qty: 2, specs: '8GB/256GB • Snapdragon 8s Gen 3 • 120W SuperVOOC', badge: 'Flagship', featured: 0 },
    { name: 'Realme Narzo 90x 5G', brand: 'Realme', category: 'smartphone', subcategory: '5G Smartphone', price: 12999, mrp: 15999, stock_status: 'In Stock', stock_qty: 9, specs: '6GB/128GB • 120Hz Eye-Comfort • 5000mAh 45W', badge: 'Gaming', featured: 0 },
    { name: 'Realme N61', brand: 'Realme', category: 'smartphone', subcategory: '4G Smartphone', price: 7499, mrp: 9499, stock_status: 'In Stock', stock_qty: 11, specs: '4GB/64GB • ArmorShell Protection • 5000mAh', badge: '', featured: 0 },

    // --- SMARTPHONES: TECNO, ITEL, MOTOROLA ---
    { name: 'Tecno Pop 9 5G', brand: 'Tecno', category: 'smartphone', subcategory: '5G Smartphone', price: 9499, mrp: 11999, stock_status: 'In Stock', stock_qty: 8, specs: '4GB/128GB • 48MP Sony IMX582 • Dual Stereo Speakers', badge: 'NFC + IR', featured: 0 },
    { name: 'Itel Color 5G', brand: 'Itel', category: 'smartphone', subcategory: '5G Smartphone', price: 9999, mrp: 12499, stock_status: 'In Stock', stock_qty: 7, specs: '6GB/128GB • Color Changing Back • 50MP AI Camera', badge: 'Color Back', featured: 0 },
    { name: 'Motorola G45 / G85 5G', brand: 'Motorola', category: 'smartphone', subcategory: '5G Smartphone', price: 11999, mrp: 14999, stock_status: 'In Stock', stock_qty: 6, specs: '8GB/128GB • Clean Android • Vegan Leather • 50MP OIS', badge: 'Clean UI', featured: 1 },

    // --- KEYPAD FEATURE PHONES ---
    { name: 'Itel Super Guru / Ace 2 Keypad', brand: 'Itel', category: 'keypad', subcategory: 'Keypad Feature Phone', price: 1199, mrp: 1599, stock_status: 'In Stock', stock_qty: 20, specs: 'Dual SIM • Long-Lasting Battery • Wireless FM • Torch', badge: 'Best Seller', featured: 1 },
    { name: 'Lava A1 Josh / Hero 600i', brand: 'Lava', category: 'keypad', subcategory: 'Keypad Feature Phone', price: 1099, mrp: 1499, stock_status: 'In Stock', stock_qty: 18, specs: '1000mAh-1800mAh Battery • Call Recording • Polycarbonate', badge: 'Made in India', featured: 0 },
    { name: 'Nokia 105 / 110 Classic', brand: 'Nokia', category: 'keypad', subcategory: 'Keypad Feature Phone', price: 1399, mrp: 1699, stock_status: 'In Stock', stock_qty: 15, specs: 'Built-in UPI Scan & Pay • 12 Days Standby • Tough Body', badge: 'UPI Ready', featured: 1 },
    { name: 'Micromax X412 / X816 Long Battery', brand: 'Micromax', category: 'keypad', subcategory: 'Keypad Feature Phone', price: 1149, mrp: 1499, stock_status: 'In Stock', stock_qty: 14, specs: '2500mAh Jumbo Battery • Loud Speaker • Big Torch', badge: 'Jumbo Battery', featured: 0 },

    // --- ACCESSORIES: PROTECTION & CASES ---
    { name: 'Silicone & Soft TPU Cases (All Models)', brand: 'Shree Ram Essentials', category: 'accessory', subcategory: 'Protection & Cases', price: 149, mrp: 299, stock_status: 'In Stock', stock_qty: 100, specs: 'Microfiber Lining • Shockproof Corners • All Vivo/Oppo/Redmi/Realme', badge: 'Top Pick', featured: 0 },
    { name: 'Designer & Camera Protection Back Covers', brand: 'Shree Ram Essentials', category: 'accessory', subcategory: 'Protection & Cases', price: 199, mrp: 399, stock_status: 'In Stock', stock_qty: 85, specs: 'Raised Camera Bump Guard • Matte & Printed Designs • Transparent', badge: 'Trending', featured: 1 },
    { name: 'HD 11D Tempered Glass / Matte Screen Guard', brand: 'Shree Ram Essentials', category: 'accessory', subcategory: 'Protection & Cases', price: 99, mrp: 249, stock_status: 'In Stock', stock_qty: 150, specs: 'Edge-to-Edge Fit • Anti-Fingerprint • Free Installation at Shop', badge: 'Free Apply', featured: 0 },
    { name: 'Curved UV Tempered Glass (V27 Pro / GT6 / Curved)', brand: 'Shree Ram Essentials', category: 'accessory', subcategory: 'Protection & Cases', price: 299, mrp: 599, stock_status: 'In Stock', stock_qty: 40, specs: 'Full Liquid Glue UV Cure • Fingerprint Sensor Compatible', badge: 'Curved Glass', featured: 0 },

    // --- ACCESSORIES: POWER & CHARGING ---
    { name: '120W SuperVOOC / HyperCharge Adapter', brand: 'Original / OEM', category: 'accessory', subcategory: 'Power & Charging', price: 1299, mrp: 1999, stock_status: 'In Stock', stock_qty: 12, specs: '120W Max Output • Smart Temp Control • Type-C Fast Cable', badge: 'Super Fast', featured: 1 },
    { name: '22W / 33W / 65W Fast Chargers (All Brands)', brand: 'Multi-Brand', category: 'accessory', subcategory: 'Power & Charging', price: 499, mrp: 899, stock_status: 'In Stock', stock_qty: 35, specs: 'PD / FlashCharge / VOOC Compatible • Over-Voltage Protection', badge: 'Warranty', featured: 0 },
    { name: 'Braided Type-C & Micro-USB Fast Data Cables', brand: 'Multi-Brand', category: 'accessory', subcategory: 'Power & Charging', price: 149, mrp: 299, stock_status: 'In Stock', stock_qty: 80, specs: '6A Fast Charging • High-Speed Data Sync • Tangle-Free', badge: '', featured: 0 },
    { name: 'Dual-Port Fast Car Charger & 20000mAh Power Bank', brand: 'Multi-Brand', category: 'accessory', subcategory: 'Power & Charging', price: 1199, mrp: 1799, stock_status: 'In Stock', stock_qty: 16, specs: '22.5W Dual USB + Type-C Output • Li-Polymer Safe Cells', badge: 'Travel Ready', featured: 0 },
    { name: 'Original / High-Backup Mobile Batteries', brand: 'OEM Certified', category: 'accessory', subcategory: 'Power & Charging', price: 699, mrp: 1199, stock_status: 'In Stock', stock_qty: 30, specs: 'For Vivo, Oppo, Redmi, Realme, Samsung & Keypad Phones', badge: '6M Warranty', featured: 0 },

    // --- ACCESSORIES: AUDIO & STORAGE ---
    { name: 'Bluetooth Neckbands (40H Playtime)', brand: 'boAt / Realme / Boult', category: 'accessory', subcategory: 'Audio & Storage', price: 799, mrp: 1499, stock_status: 'In Stock', stock_qty: 22, specs: 'Fast Charge 10min=10hr • Magnetic Earbuds • Deep Bass', badge: 'Best Seller', featured: 1 },
    { name: 'TWS Wireless Earbuds & Over-Ear Headphones', brand: 'boAt / Noise / Mivi', category: 'accessory', subcategory: 'Audio & Storage', price: 999, mrp: 1999, stock_status: 'In Stock', stock_qty: 18, specs: 'ENC Calling Mic • Low Latency Gaming Mode • Type-C Case', badge: 'ENC Mic', featured: 0 },
    { name: 'Wired Earphones & Portable Bluetooth Speakers', brand: 'Multi-Brand', category: 'accessory', subcategory: 'Audio & Storage', price: 249, mrp: 499, stock_status: 'In Stock', stock_qty: 40, specs: '3.5mm & Type-C Earphones • Loud DJ Mini BT Speakers', badge: '', featured: 0 },
    { name: 'SanDisk / HP Memory Cards & Pen Drives (32GB–128GB)', brand: 'SanDisk / HP', category: 'accessory', subcategory: 'Audio & Storage', price: 449, mrp: 799, stock_status: 'In Stock', stock_qty: 28, specs: 'Class 10 UHS-I MicroSD • USB 3.0 High-Speed Pen Drives', badge: '100% Original', featured: 0 },

    // --- ACCESSORIES: GAMING & UTILITY ---
    { name: 'Semiconductor Mobile Phone Cooler (Cooling Fan)', brand: 'Pro Gaming', category: 'accessory', subcategory: 'Gaming & Utility', price: 649, mrp: 1199, stock_status: 'In Stock', stock_qty: 10, specs: 'Rapid Peltier Cooling • RGB Fan • Zero Lag BGMI/FreeFire', badge: 'Gamer Choice', featured: 1 },
    { name: 'OTG Adapters, Adjustable Stands & Cleaning Kits', brand: 'Shree Ram Essentials', category: 'accessory', subcategory: 'Gaming & Utility', price: 120, mrp: 249, stock_status: 'In Stock', stock_qty: 60, specs: 'Type-C & Micro OTG • Foldable Desk Stand • Lens/Port Kit', badge: 'Combo Ready', featured: 0 },
  ];

  const stmt = db.prepare(`
    INSERT INTO products (name, brand, category, subcategory, price, mrp, stock_status, stock_qty, specs, badge, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of products) {
    stmt.run(p.name, p.brand, p.category, p.subcategory, p.price, p.mrp, p.stock_status, p.stock_qty, p.specs, p.badge, p.featured);
  }
}

function seedServices() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  if (count > 0) return;

  const services = [
    // --- REPAIRING LAB ---
    {
      pillar: 'repair',
      category: 'Display & Touch',
      title: 'Display & Folder Replacement (All Brands)',
      description: 'Original & high-brightness OG/AMOLED/IPS display folder replacement for Vivo, Oppo, Redmi, POCO, Realme, Samsung, Motorola, iPhone & Tecno with proper framing glue.',
      price_label: 'Starts ₹750',
      turnaround: '45 – 90 Mins',
      sort_order: 1,
    },
    {
      pillar: 'repair',
      category: 'Chip-Level & Motherboard',
      title: 'Chip-Level & Motherboard Repair',
      description: 'Micro-soldering via trinocular microscope & SMD rework station: Power IC, Charging IC, EMMC/UFS CPU reballing, short-circuit removal & dead phone recovery.',
      price_label: 'Free Diagnosis • Quote First',
      turnaround: 'Same Day – 24 Hrs',
      sort_order: 2,
    },
    {
      pillar: 'repair',
      category: 'Power & Charging',
      title: 'Charging Jack / Pin Repair & Battery Replacement',
      description: 'Type-C & Micro-USB charging connector/sub-board replacement and genuine high-backup battery swap with testing.',
      price_label: 'Starts ₹200',
      turnaround: '30 Mins',
      sort_order: 3,
    },
    {
      pillar: 'repair',
      category: 'Audio & Network',
      title: 'Speaker, Mic, Ringer & Network Signal Repair',
      description: 'Fix low ear-speaker volume, broken mic, ringer buzzer, SIM card slot, Wi-Fi/Bluetooth & No Service / 4G-5G network antenna issues.',
      price_label: 'Starts ₹250',
      turnaround: '30 – 60 Mins',
      sort_order: 4,
    },
    {
      pillar: 'repair',
      category: 'Liquid & Cleaning',
      title: 'Water Damage Recovery & Ultrasonic Cleaning',
      description: 'Emergency motherboard PCB ultrasonic chemical wash, corrosion removal, short-trace restoration & data-safe recovery for water-dropped phones.',
      price_label: 'Starts ₹350',
      turnaround: '2 – 4 Hrs',
      sort_order: 5,
    },
    {
      pillar: 'repair',
      category: 'Software Lab',
      title: 'Software Flashing, Hang-on-Logo Fix & Unlocking',
      description: 'Official firmware flashing, bootloop / hang-on-logo fix, pattern/FRP unlock (with valid owner proof), and virus/storage optimization.',
      price_label: 'Starts ₹200',
      turnaround: '30 – 60 Mins',
      sort_order: 6,
    },

    // --- GRAHAK SEVA KENDRA (CSC) ---
    {
      pillar: 'csc',
      category: 'Identity Cards',
      title: 'Aadhaar Card Services (Guidance & PVC Print)',
      description: 'Aadhaar update guidance, status tracking, Aadhaar-PAN linking check, Aadhaar download & high-quality laminated PVC smart card printing.',
      price_label: 'Starts ₹30',
      turnaround: '10 Mins',
      sort_order: 10,
    },
    {
      pillar: 'csc',
      category: 'Identity Cards',
      title: 'PAN Card (New / Correction / Instant e-PAN)',
      description: 'New PAN application (NSDL/UTIITSL), name/DOB/photo correction, lost PAN reprint & instant e-PAN download + PVC print.',
      price_label: 'Official Govt Fee + Nominal Charge',
      turnaround: '15 Mins Filing',
      sort_order: 11,
    },
    {
      pillar: 'csc',
      category: 'Identity Cards',
      title: 'Voter ID & Ayushman Bharat Health Card',
      description: 'New Voter ID enrollment, address/epic correction, and Ayushman Bharat (PM-JAY) Golden Health Card e-KYC & card print.',
      price_label: 'Starts ₹40',
      turnaround: '15 Mins',
      sort_order: 12,
    },
    {
      pillar: 'csc',
      category: 'Government Certificates',
      title: 'Caste (Jati), Domicile (Niwas) & Income (Aay) Certificate',
      description: 'Jharsewa / Jharkhand online certificate filing for Caste, Residential/Domicile & Income certificates with proper document scanning and tracking.',
      price_label: 'Nominal CSC Fee',
      turnaround: '15 Mins Filing',
      sort_order: 13,
    },
    {
      pillar: 'csc',
      category: 'Government Certificates',
      title: 'Birth & Death Certificate Online Services',
      description: 'Registration guidance, online application support, verification tracking and official certificate printout.',
      price_label: 'Nominal CSC Fee',
      turnaround: '20 Mins Filing',
      sort_order: 14,
    },
    {
      pillar: 'csc',
      category: 'Government Certificates',
      title: 'Driving Licence (Learner & Permanent DL)',
      description: 'Parivahan Sarathi portal slot booking, Learner Licence (LL) application, Permanent DL renewal & smart card status check.',
      price_label: 'Govt Fee + Form Charge',
      turnaround: '20 Mins Filing',
      sort_order: 15,
    },
    {
      pillar: 'csc',
      category: 'Print & Photo Studio',
      title: 'Urgent Passport Size Photo (5 Mins)',
      description: 'Studio-quality crisp passport & stamp-size photos with instant background cleanup — ready in just 5 minutes.',
      price_label: '₹40 (Set)',
      turnaround: '5 Mins',
      sort_order: 16,
    },
    {
      pillar: 'csc',
      category: 'Print & Photo Studio',
      title: 'B&W / Colour Xerox, Scanning & Hot Pouch Lamination',
      description: 'High-speed B&W and Colour photocopy (Xerox), multi-page PDF document scanning, and heavy-duty hot pouch lamination for marksheets & IDs.',
      price_label: 'Starts ₹2 / Page',
      turnaround: 'Instant',
      sort_order: 17,
    },
    {
      pillar: 'csc',
      category: 'Print & Photo Studio',
      title: 'Online Exam, Job & Scholarship Form Filling',
      description: 'SSC, Railway, JSSC, Army Agniveer, College Admission, E-Kalyan Scholarship & Ration Card online form submission with error-free document resizing.',
      price_label: 'Starts ₹50',
      turnaround: '15 – 25 Mins',
      sort_order: 18,
    },

    // --- BANKING, MONEY TRANSFER & TELECOM ---
    {
      pillar: 'banking',
      category: 'Banking & Cash',
      title: 'AEPS Cash Withdrawal (Aadhaar Biometric)',
      description: 'Withdraw cash instantly from any Aadhaar-linked bank account using fingerprint biometric verification — no ATM card needed!',
      price_label: 'Instant Cash',
      turnaround: '2 Mins',
      sort_order: 20,
    },
    {
      pillar: 'banking',
      category: 'Banking & Cash',
      title: 'Micro ATM Service (Debit / ATM Card)',
      description: 'Cash withdrawal and instant bank balance inquiry using any RuPay, Visa, or Mastercard Debit/ATM card safely at our counter.',
      price_label: 'Instant Cash',
      turnaround: '2 Mins',
      sort_order: 21,
    },
    {
      pillar: 'banking',
      category: 'Banking & Cash',
      title: 'Domestic Money Transfer (DMT) Across India',
      description: 'Send money directly to any bank account in India within seconds via IMPS/NEFT with printed transaction receipt.',
      price_label: 'Instant Transfer',
      turnaround: '2 Mins',
      sort_order: 22,
    },
    {
      pillar: 'banking',
      category: 'Utility Bills',
      title: 'Electricity, Water, Gas & FASTag Recharge',
      description: 'JBVNL Electricity bill payment, LPG gas cylinder booking, water bills, and instant NHAI FASTag recharge with official receipt.',
      price_label: 'Official BBPS Receipt',
      turnaround: '2 Mins',
      sort_order: 23,
    },
    {
      pillar: 'banking',
      category: 'Airtel MNP & Telecom',
      title: 'Airtel MNP Kendra (Port Any SIM to Airtel 5G Plus)',
      description: 'Port Jio, Vi, or BSNL to Airtel 5G Plus without changing your mobile number! Special FRC plans & complimentary welcome offers.',
      price_label: 'Same Number • Fast Port',
      turnaround: '5 Mins KYC',
      sort_order: 24,
    },
    {
      pillar: 'banking',
      category: 'Airtel MNP & Telecom',
      title: 'New SIM Activation & All Mobile/DTH Recharges',
      description: 'Instant e-KYC new SIM activation for Airtel, Jio, Vi, BSNL plus all prepaid/postpaid mobile & Tata Play/Airtel DTH/Dish TV recharges.',
      price_label: 'All Operators',
      turnaround: '5 Mins',
      sort_order: 25,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO services (pillar, category, title, description, price_label, turnaround, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of services) {
    stmt.run(s.pillar, s.category, s.title, s.description, s.price_label, s.turnaround, s.sort_order);
  }
}

function seedSampleTicketsAndInquiries() {
  const repairCount = db.prepare('SELECT COUNT(*) AS count FROM repair_bookings').get().count;
  if (repairCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO repair_bookings (ticket_code, customer_name, phone, device_brand, device_model, issue_type, issue_description, estimated_cost, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run('SRM-R101', 'Rahul Kumar', '9835112233', 'Vivo', 'V27 Pro', 'Display & Folder Replacement', 'Broken curved AMOLED display after drop, touch not working.', 4200, 'Repairing', 'New OG curved folder tested, UV curing in progress.');
    stmt.run('SRM-R102', 'Priya Kumari', '9122445566', 'Redmi', 'Note 13 5G', 'Charging Jack / Pin Repair', 'Phone not fast charging, loose Type-C port.', 350, 'Ready', 'Sub-board cleaned and new Type-C port soldered. Ready for pickup.');
    stmt.run('SRM-R103', 'Vikash Verma', '7004889911', 'Realme', 'P1 5G', 'Water Damage Recovery', 'Fell in rain water, phone is dead.', 850, 'Diagnosing', 'Ultrasonic PCB wash done, checking power IC line.');
  }

  const cscCount = db.prepare('SELECT COUNT(*) AS count FROM csc_requests').get().count;
  if (cscCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO csc_requests (reference_code, customer_name, phone, service_category, service_name, documents_note, fee, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run('SRM-C201', 'Amit Paswan', '9934556677', 'Government Certificates', 'Income Certificate (Aay)', 'Aadhaar, Ration Card, Self-declaration submitted', 120, 'Processing', 'Filed on Jharsewa portal, CO verification pending.');
    stmt.run('SRM-C202', 'Sunita Devi', '8210334455', 'Identity Cards', 'PAN Card (New / Correction)', 'Aadhaar + 2 Passport photos submitted for name correction', 200, 'Ready for Pickup', 'e-PAN received & PVC card printed at shop.');
    stmt.run('SRM-C203', 'Rohan Mehta', '9570112244', 'Print & Photo Studio', 'Online Exam / Scholarship Form', 'E-Kalyan Post-Matric Scholarship form + Bonafide upload', 100, 'Completed', 'Application submitted and acknowledgment slip handed over.');
  }

  const inqCount = db.prepare('SELECT COUNT(*) AS count FROM inquiries').get().count;
  if (inqCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO inquiries (customer_name, phone, inquiry_type, subject, message, status, admin_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run('Sandeep Yadav', '9431778899', 'Airtel MNP', 'Port Jio SIM to Airtel 5G Plus', 'Want to port 2 family numbers to Airtel this evening around 5 PM.', 'New', '');
    stmt.run('Manish Tiwari', '7903221100', 'Product Order', 'Vivo T4x 5G (6/128GB)', 'Is Vivo T4x 5G available in Nitro Blue color? Want tempered glass & cover too.', 'Contacted', 'Confirmed stock over WhatsApp.');
  }
}
