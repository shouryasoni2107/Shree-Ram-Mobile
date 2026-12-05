CREATE TABLE "csc_requests" (
	"id" serial PRIMARY KEY,
	"reference_code" text NOT NULL UNIQUE,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"service_category" text NOT NULL,
	"service_name" text NOT NULL,
	"documents_note" text DEFAULT '' NOT NULL,
	"fee" integer,
	"status" text DEFAULT 'Received' NOT NULL,
	"admin_notes" text DEFAULT '' NOT NULL,
	"created_at" text DEFAULT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') NOT NULL,
	"updated_at" text DEFAULT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" serial PRIMARY KEY,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"inquiry_type" text NOT NULL,
	"subject" text DEFAULT '' NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'New' NOT NULL,
	"admin_notes" text DEFAULT '' NOT NULL,
	"created_at" text DEFAULT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"brand" text NOT NULL,
	"category" text NOT NULL,
	"subcategory" text NOT NULL,
	"price" integer NOT NULL,
	"mrp" integer NOT NULL,
	"stock_status" text DEFAULT 'In Stock' NOT NULL,
	"stock_qty" integer DEFAULT 10 NOT NULL,
	"specs" text DEFAULT '' NOT NULL,
	"badge" text DEFAULT '' NOT NULL,
	"featured" integer DEFAULT 0 NOT NULL,
	"created_at" text DEFAULT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE TABLE "repair_bookings" (
	"id" serial PRIMARY KEY,
	"ticket_code" text NOT NULL UNIQUE,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"device_brand" text NOT NULL,
	"device_model" text NOT NULL,
	"issue_type" text NOT NULL,
	"issue_description" text DEFAULT '' NOT NULL,
	"estimated_cost" integer,
	"status" text DEFAULT 'Pending' NOT NULL,
	"admin_notes" text DEFAULT '' NOT NULL,
	"created_at" text DEFAULT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') NOT NULL,
	"updated_at" text DEFAULT to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" serial PRIMARY KEY,
	"pillar" text NOT NULL,
	"category" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"price_label" text NOT NULL,
	"turnaround" text DEFAULT 'Same Day' NOT NULL,
	"is_active" integer DEFAULT 1 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "store_settings" (
	"key" text PRIMARY KEY,
	"value" text NOT NULL
);
--> statement-breakpoint
INSERT INTO "store_settings" ("key", "value") VALUES
  ('shop_name', 'Shree Ram Mobile Shop'),
  ('shop_name_hindi', 'श्री राम मोबाईल शॉप'),
  ('subtitle', 'Grahak Seva Kendra, Mobile Store & Chip-Level Repairing Center'),
  ('tagline', 'Aapka Apna Bharosemand Mobile Store, Repairing Lab Aur Digital Seva Kendra'),
  ('proprietor', 'Anshu Gupta'),
  ('address', 'Nawa Bazar, Palamu, Jharkhand – 822113'),
  ('phone', '+91 9693963548'),
  ('whatsapp', '919693963548'),
  ('email', 'shreerammobile507@gmail.com'),
  ('opening_hours', 'Monday – Sunday | 9:00 AM – 9:00 PM'),
  ('announcement_banner', '🎉 Airtel 5G Plus MNP Kendra: Port Any SIM Without Changing Number | Instant AEPS Cash Withdrawal & Chip-Level Repair Lab Open Daily 9 AM – 9 PM!'),
  ('hero_badge', 'Nawa Bazar, Palamu • Trusted Since Day 1');
--> statement-breakpoint
INSERT INTO "products" ("name", "brand", "category", "subcategory", "price", "mrp", "stock_status", "stock_qty", "specs", "badge", "featured") VALUES
  ('Vivo V50 5G', 'Vivo', 'smartphone', '5G Smartphone', 34999, 39999, 'In Stock', 6, '8GB/256GB • ZEISS 50MP Camera • 6000mAh 90W', 'New Arrival', 1),
  ('Vivo V27 Pro 5G', 'Vivo', 'smartphone', '5G Smartphone', 32999, 37999, 'In Stock', 4, '8GB/128GB • 3D Curved AMOLED • Aura Light OIS', 'Best Seller', 1),
  ('Vivo V20', 'Vivo', 'smartphone', '4G Smartphone', 21990, 24990, 'In Stock', 3, '8GB/128GB • 44MP Eye Autofocus • Ultra Slim', '', 0),
  ('Vivo T4x 5G', 'Vivo', 'smartphone', '5G Smartphone', 13999, 17999, 'In Stock', 12, '6GB/128GB • Dimensity 7300 5G • 6500mAh Battery', 'Value 5G', 1),
  ('Vivo T3x 5G', 'Vivo', 'smartphone', '5G Smartphone', 12999, 16499, 'In Stock', 9, '6GB/128GB • Snapdragon 6 Gen 1 • 6000mAh 44W', 'Popular', 0),
  ('Vivo Y200e 5G', 'Vivo', 'smartphone', '5G Smartphone', 18999, 22999, 'In Stock', 7, '8GB/128GB • Eco-Fiber Leather • 120Hz AMOLED', '', 0),
  ('Vivo Y31', 'Vivo', 'smartphone', '5G Smartphone', 14999, 17999, 'In Stock', 8, '6GB/128GB • 50MP AI Camera • 5000mAh Fast Charge', '', 0),
  ('Vivo Y19s', 'Vivo', 'smartphone', '4G Smartphone', 10999, 13999, 'In Stock', 10, '6GB/128GB • 5500mAh Battery • IP64 Splash Resistant', 'Budget Pick', 0),
  ('Oppo K13x 5G', 'Oppo', 'smartphone', '5G Smartphone', 14999, 17999, 'In Stock', 8, '6GB/128GB • 360° Damage-Proof Armour • 45W SuperVOOC', 'Tough 5G', 1),
  ('Oppo A-Series (A3x / A5 Pro)', 'Oppo', 'smartphone', '5G Smartphone', 12499, 15999, 'In Stock', 11, '4GB/128GB • Military-Grade Shock Resistance • 5100mAh', 'Durable', 0),
  ('Redmi Note 13 5G', 'Redmi', 'smartphone', '5G Smartphone', 15999, 20999, 'In Stock', 9, '6GB/128GB • 108MP Pro Camera • 120Hz AMOLED', 'Best Seller', 1),
  ('Redmi A4 5G', 'Redmi', 'smartphone', '5G Smartphone', 8499, 10999, 'In Stock', 15, '4GB/64GB • Snapdragon 4s Gen 2 • 120Hz 6.88" Display', '5G Under 9K', 1),
  ('Redmi A5', 'Redmi', 'smartphone', '4G Smartphone', 6999, 8999, 'In Stock', 14, '4GB/64GB • 5200mAh Battery • 32MP AI Dual Camera', 'Budget King', 0),
  ('Redmi 14C 5G', 'Redmi', 'smartphone', '5G Smartphone', 9999, 12999, 'In Stock', 10, '4GB/128GB • Starlight Design • 5160mAh Battery', '', 0),
  ('Redmi 15C', 'Redmi', 'smartphone', '4G Smartphone', 9499, 11999, 'In Stock', 8, '6GB/128GB • 6.88" Smooth Display • 50MP AI Camera', 'New', 0),
  ('POCO C71', 'POCO', 'smartphone', '4G Smartphone', 6799, 8999, 'In Stock', 12, '4GB/64GB • 120Hz Display • 5200mAh Battery', 'Student Pick', 0),
  ('POCO C75 5G', 'POCO', 'smartphone', '5G Smartphone', 8499, 10999, 'In Stock', 10, '4GB/64GB • Sony 50MP Camera • Snapdragon 4s Gen 2', 'Hot Deal', 1),
  ('POCO M7 5G', 'POCO', 'smartphone', '5G Smartphone', 10499, 13999, 'In Stock', 9, '6GB/128GB • 120Hz HD+ Display • 5160mAh Fast Charge', 'Fast 5G', 0),
  ('Realme P1 5G', 'Realme', 'smartphone', '5G Smartphone', 14999, 19999, 'In Stock', 7, '6GB/128GB • 120Hz AMOLED • Dimensity 7050 5G', 'AMOLED 5G', 0),
  ('Realme P3 5G', 'Realme', 'smartphone', '5G Smartphone', 16999, 20999, 'In Stock', 8, '6GB/128GB • 6000mAh Titan Battery • IP69 Waterproof', 'New Arrival', 1),
  ('Realme GT 6 5G', 'Realme', 'smartphone', '5G Smartphone', 35999, 43999, 'Low Stock', 2, '8GB/256GB • Snapdragon 8s Gen 3 • 120W SuperVOOC', 'Flagship', 0),
  ('Realme Narzo 90x 5G', 'Realme', 'smartphone', '5G Smartphone', 12999, 15999, 'In Stock', 9, '6GB/128GB • 120Hz Eye-Comfort • 5000mAh 45W', 'Gaming', 0),
  ('Realme N61', 'Realme', 'smartphone', '4G Smartphone', 7499, 9499, 'In Stock', 11, '4GB/64GB • ArmorShell Protection • 5000mAh', '', 0),
  ('Tecno Pop 9 5G', 'Tecno', 'smartphone', '5G Smartphone', 9499, 11999, 'In Stock', 8, '4GB/128GB • 48MP Sony IMX582 • Dual Stereo Speakers', 'NFC + IR', 0),
  ('Itel Color 5G', 'Itel', 'smartphone', '5G Smartphone', 9999, 12499, 'In Stock', 7, '6GB/128GB • Color Changing Back • 50MP AI Camera', 'Color Back', 0),
  ('Motorola G45 / G85 5G', 'Motorola', 'smartphone', '5G Smartphone', 11999, 14999, 'In Stock', 6, '8GB/128GB • Clean Android • Vegan Leather • 50MP OIS', 'Clean UI', 1),
  ('Itel Super Guru / Ace 2 Keypad', 'Itel', 'keypad', 'Keypad Feature Phone', 1199, 1599, 'In Stock', 20, 'Dual SIM • Long-Lasting Battery • Wireless FM • Torch', 'Best Seller', 1),
  ('Lava A1 Josh / Hero 600i', 'Lava', 'keypad', 'Keypad Feature Phone', 1099, 1499, 'In Stock', 18, '1000mAh-1800mAh Battery • Call Recording • Polycarbonate', 'Made in India', 0),
  ('Nokia 105 / 110 Classic', 'Nokia', 'keypad', 'Keypad Feature Phone', 1399, 1699, 'In Stock', 15, 'Built-in UPI Scan & Pay • 12 Days Standby • Tough Body', 'UPI Ready', 1),
  ('Micromax X412 / X816 Long Battery', 'Micromax', 'keypad', 'Keypad Feature Phone', 1149, 1499, 'In Stock', 14, '2500mAh Jumbo Battery • Loud Speaker • Big Torch', 'Jumbo Battery', 0),
  ('Silicone & Soft TPU Cases (All Models)', 'Shree Ram Essentials', 'accessory', 'Protection & Cases', 149, 299, 'In Stock', 100, 'Microfiber Lining • Shockproof Corners • All Vivo/Oppo/Redmi/Realme', 'Top Pick', 0),
  ('Designer & Camera Protection Back Covers', 'Shree Ram Essentials', 'accessory', 'Protection & Cases', 199, 399, 'In Stock', 85, 'Raised Camera Bump Guard • Matte & Printed Designs • Transparent', 'Trending', 1),
  ('HD 11D Tempered Glass / Matte Screen Guard', 'Shree Ram Essentials', 'accessory', 'Protection & Cases', 99, 249, 'In Stock', 150, 'Edge-to-Edge Fit • Anti-Fingerprint • Free Installation at Shop', 'Free Apply', 0),
  ('Curved UV Tempered Glass (V27 Pro / GT6 / Curved)', 'Shree Ram Essentials', 'accessory', 'Protection & Cases', 299, 599, 'In Stock', 40, 'Full Liquid Glue UV Cure • Fingerprint Sensor Compatible', 'Curved Glass', 0),
  ('120W SuperVOOC / HyperCharge Adapter', 'Original / OEM', 'accessory', 'Power & Charging', 1299, 1999, 'In Stock', 12, '120W Max Output • Smart Temp Control • Type-C Fast Cable', 'Super Fast', 1),
  ('22W / 33W / 65W Fast Chargers (All Brands)', 'Multi-Brand', 'accessory', 'Power & Charging', 499, 899, 'In Stock', 35, 'PD / FlashCharge / VOOC Compatible • Over-Voltage Protection', 'Warranty', 0),
  ('Braided Type-C & Micro-USB Fast Data Cables', 'Multi-Brand', 'accessory', 'Power & Charging', 149, 299, 'In Stock', 80, '6A Fast Charging • High-Speed Data Sync • Tangle-Free', '', 0),
  ('Dual-Port Fast Car Charger & 20000mAh Power Bank', 'Multi-Brand', 'accessory', 'Power & Charging', 1199, 1799, 'In Stock', 16, '22.5W Dual USB + Type-C Output • Li-Polymer Safe Cells', 'Travel Ready', 0),
  ('Original / High-Backup Mobile Batteries', 'OEM Certified', 'accessory', 'Power & Charging', 699, 1199, 'In Stock', 30, 'For Vivo, Oppo, Redmi, Realme, Samsung & Keypad Phones', '6M Warranty', 0),
  ('Bluetooth Neckbands (40H Playtime)', 'boAt / Realme / Boult', 'accessory', 'Audio & Storage', 799, 1499, 'In Stock', 22, 'Fast Charge 10min=10hr • Magnetic Earbuds • Deep Bass', 'Best Seller', 1),
  ('TWS Wireless Earbuds & Over-Ear Headphones', 'boAt / Noise / Mivi', 'accessory', 'Audio & Storage', 999, 1999, 'In Stock', 18, 'ENC Calling Mic • Low Latency Gaming Mode • Type-C Case', 'ENC Mic', 0),
  ('Wired Earphones & Portable Bluetooth Speakers', 'Multi-Brand', 'accessory', 'Audio & Storage', 249, 499, 'In Stock', 40, '3.5mm & Type-C Earphones • Loud DJ Mini BT Speakers', '', 0),
  ('SanDisk / HP Memory Cards & Pen Drives (32GB–128GB)', 'SanDisk / HP', 'accessory', 'Audio & Storage', 449, 799, 'In Stock', 28, 'Class 10 UHS-I MicroSD • USB 3.0 High-Speed Pen Drives', '100% Original', 0),
  ('Semiconductor Mobile Phone Cooler (Cooling Fan)', 'Pro Gaming', 'accessory', 'Gaming & Utility', 649, 1199, 'In Stock', 10, 'Rapid Peltier Cooling • RGB Fan • Zero Lag BGMI/FreeFire', 'Gamer Choice', 1),
  ('OTG Adapters, Adjustable Stands & Cleaning Kits', 'Shree Ram Essentials', 'accessory', 'Gaming & Utility', 120, 249, 'In Stock', 60, 'Type-C & Micro OTG • Foldable Desk Stand • Lens/Port Kit', 'Combo Ready', 0);
--> statement-breakpoint
INSERT INTO "services" ("pillar", "category", "title", "description", "price_label", "turnaround", "sort_order") VALUES
  ('repair', 'Display & Touch', 'Display & Folder Replacement (All Brands)', 'Original & high-brightness OG/AMOLED/IPS display folder replacement for Vivo, Oppo, Redmi, POCO, Realme, Samsung, Motorola, iPhone & Tecno with proper framing glue.', 'Starts ₹750', '45 – 90 Mins', 1),
  ('repair', 'Chip-Level & Motherboard', 'Chip-Level & Motherboard Repair', 'Micro-soldering via trinocular microscope & SMD rework station: Power IC, Charging IC, EMMC/UFS CPU reballing, short-circuit removal & dead phone recovery.', 'Free Diagnosis • Quote First', 'Same Day – 24 Hrs', 2),
  ('repair', 'Power & Charging', 'Charging Jack / Pin Repair & Battery Replacement', 'Type-C & Micro-USB charging connector/sub-board replacement and genuine high-backup battery swap with testing.', 'Starts ₹200', '30 Mins', 3),
  ('repair', 'Audio & Network', 'Speaker, Mic, Ringer & Network Signal Repair', 'Fix low ear-speaker volume, broken mic, ringer buzzer, SIM card slot, Wi-Fi/Bluetooth & No Service / 4G-5G network antenna issues.', 'Starts ₹250', '30 – 60 Mins', 4),
  ('repair', 'Liquid & Cleaning', 'Water Damage Recovery & Ultrasonic Cleaning', 'Emergency motherboard PCB ultrasonic chemical wash, corrosion removal, short-trace restoration & data-safe recovery for water-dropped phones.', 'Starts ₹350', '2 – 4 Hrs', 5),
  ('repair', 'Software Lab', 'Software Flashing, Hang-on-Logo Fix & Unlocking', 'Official firmware flashing, bootloop / hang-on-logo fix, pattern/FRP unlock (with valid owner proof), and virus/storage optimization.', 'Starts ₹200', '30 – 60 Mins', 6),
  ('csc', 'Identity Cards', 'Aadhaar Card Services (Guidance & PVC Print)', 'Aadhaar update guidance, status tracking, Aadhaar-PAN linking check, Aadhaar download & high-quality laminated PVC smart card printing.', 'Starts ₹30', '10 Mins', 10),
  ('csc', 'Identity Cards', 'PAN Card (New / Correction / Instant e-PAN)', 'New PAN application (NSDL/UTIITSL), name/DOB/photo correction, lost PAN reprint & instant e-PAN download + PVC print.', 'Official Govt Fee + Nominal Charge', '15 Mins Filing', 11),
  ('csc', 'Identity Cards', 'Voter ID & Ayushman Bharat Health Card', 'New Voter ID enrollment, address/epic correction, and Ayushman Bharat (PM-JAY) Golden Health Card e-KYC & card print.', 'Starts ₹40', '15 Mins', 12),
  ('csc', 'Government Certificates', 'Caste (Jati), Domicile (Niwas) & Income (Aay) Certificate', 'Jharsewa / Jharkhand online certificate filing for Caste, Residential/Domicile & Income certificates with proper document scanning and tracking.', 'Nominal CSC Fee', '15 Mins Filing', 13),
  ('csc', 'Government Certificates', 'Birth & Death Certificate Online Services', 'Registration guidance, online application support, verification tracking and official certificate printout.', 'Nominal CSC Fee', '20 Mins Filing', 14),
  ('csc', 'Government Certificates', 'Driving Licence (Learner & Permanent DL)', 'Parivahan Sarathi portal slot booking, Learner Licence (LL) application, Permanent DL renewal & smart card status check.', 'Govt Fee + Form Charge', '20 Mins Filing', 15),
  ('csc', 'Print & Photo Studio', 'Urgent Passport Size Photo (5 Mins)', 'Studio-quality crisp passport & stamp-size photos with instant background cleanup — ready in just 5 minutes.', '₹40 (Set)', '5 Mins', 16),
  ('csc', 'Print & Photo Studio', 'B&W / Colour Xerox, Scanning & Hot Pouch Lamination', 'High-speed B&W and Colour photocopy (Xerox), multi-page PDF document scanning, and heavy-duty hot pouch lamination for marksheets & IDs.', 'Starts ₹2 / Page', 'Instant', 17),
  ('csc', 'Print & Photo Studio', 'Online Exam, Job & Scholarship Form Filling', 'SSC, Railway, JSSC, Army Agniveer, College Admission, E-Kalyan Scholarship & Ration Card online form submission with error-free document resizing.', 'Starts ₹50', '15 – 25 Mins', 18),
  ('banking', 'Banking & Cash', 'AEPS Cash Withdrawal (Aadhaar Biometric)', 'Withdraw cash instantly from any Aadhaar-linked bank account using fingerprint biometric verification — no ATM card needed!', 'Instant Cash', '2 Mins', 20),
  ('banking', 'Banking & Cash', 'Micro ATM Service (Debit / ATM Card)', 'Cash withdrawal and instant bank balance inquiry using any RuPay, Visa, or Mastercard Debit/ATM card safely at our counter.', 'Instant Cash', '2 Mins', 21),
  ('banking', 'Banking & Cash', 'Domestic Money Transfer (DMT) Across India', 'Send money directly to any bank account in India within seconds via IMPS/NEFT with printed transaction receipt.', 'Instant Transfer', '2 Mins', 22),
  ('banking', 'Utility Bills', 'Electricity, Water, Gas & FASTag Recharge', 'JBVNL Electricity bill payment, LPG gas cylinder booking, water bills, and instant NHAI FASTag recharge with official receipt.', 'Official BBPS Receipt', '2 Mins', 23),
  ('banking', 'Airtel MNP & Telecom', 'Airtel MNP Kendra (Port Any SIM to Airtel 5G Plus)', 'Port Jio, Vi, or BSNL to Airtel 5G Plus without changing your mobile number! Special FRC plans & complimentary welcome offers.', 'Same Number • Fast Port', '5 Mins KYC', 24),
  ('banking', 'Airtel MNP & Telecom', 'New SIM Activation & All Mobile/DTH Recharges', 'Instant e-KYC new SIM activation for Airtel, Jio, Vi, BSNL plus all prepaid/postpaid mobile & Tata Play/Airtel DTH/Dish TV recharges.', 'All Operators', '5 Mins', 25);
