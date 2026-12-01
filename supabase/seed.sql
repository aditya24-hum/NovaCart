-- ==============================================================================
-- NovaCart Database Seed Script (Audited against actual Supabase PostgreSQL schema)
--
-- Table schemas referenced:
-- categories:
--   id (uuid), name (text), slug (text), description (text), image_url (text),
--   is_active (boolean), created_at (timestamptz)
--
-- products:
--   id (uuid), category_id (uuid), name (text), slug (text), description (text),
--   price (numeric), original_price (numeric), stock (integer), images (text[]),
--   specifications (jsonb), rating (numeric), review_count (integer),
--   is_featured (boolean), is_active (boolean), created_at (timestamptz), updated_at (timestamptz)
-- ==============================================================================

-- 1. SEED CATEGORIES (Insert categories first so products can reference valid category_id)
INSERT INTO categories (
  id,
  name,
  slug,
  description,
  image_url,
  is_active,
  created_at
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Audio & Headphones',
    'audio',
    'Studio-grade acoustic headphones, ANC wireless earphones, and audio accessories.',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    TRUE,
    NOW()
  ),
  (
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'Smart Wearables',
    'wearables',
    'Titanium smartwatches, biometric health monitors, and intelligent fitness bands.',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    TRUE,
    NOW()
  ),
  (
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'Laptops & Computing',
    'computing',
    'Custom mechanical keyboards, ergonomic desk mounts, and GaN fast chargers.',
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
    TRUE,
    NOW()
  ),
  (
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'Smartphones & Tablets',
    'smartphones',
    'High refresh rate creative tablets, flagship phones, and stylus accessories.',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02560?auto=format&fit=crop&w=600&q=80',
    TRUE,
    NOW()
  ),
  (
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
    'Cameras & Optics',
    'cameras',
    'Full-frame mirrorless cinema cameras, prime lenses, and studio creators gear.',
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
    TRUE,
    NOW()
  ),
  (
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
    'Home & Lifestyle',
    'lifestyle',
    'Minimalist desk lighting, ergonomic workspace gear, and premium leather travel packs.',
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=600&q=80',
    TRUE,
    NOW()
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  is_active = EXCLUDED.is_active;


-- 2. SEED PRODUCTS
-- Notes:
-- - Main product image is stored as the first element in images array.
-- - 'specifications' jsonb contains technical specs, feature bullet list, and product badge.
-- - References valid category_id matching categories above.
-- - Idempotent via ON CONFLICT (slug) DO UPDATE.
INSERT INTO products (
  id,
  category_id,
  name,
  slug,
  description,
  price,
  original_price,
  stock,
  images,
  specifications,
  rating,
  review_count,
  is_featured,
  is_active,
  created_at,
  updated_at
)
VALUES
  -- 1. NovaSound Pro Wireless ANC Headphones
  (
    '11111111-1111-1111-1111-111111111111',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'NovaSound Pro Wireless ANC Headphones',
    'novasound-pro-headphones',
    'Crafted with precision-milled aluminum arms and acoustic memory foam ear cups, the NovaSound Pro isolates you from ambient disruptions while reproducing high-resolution audio with unmatched spatial realism. Powered by dual 40mm custom bio-cellulose drivers.',
    14999.00,
    19999.00,
    18,
    ARRAY[
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "Best Seller",
      "shortDescription": "Studio-grade active noise cancellation with 40-hour ultra-extended battery life.",
      "features": [
        "Hybrid Active Noise Cancellation (ANC) with transparency mode",
        "Up to 40 hours playtime with ANC enabled",
        "Fast charging: 10 minutes gives 5 hours playback",
        "Multi-point Bluetooth 5.3 connection",
        "Ultra-soft breathable protein leather ear cushions"
      ],
      "specs": [
        {"name": "Driver Size", "value": "40mm Bio-Cellulose"},
        {"name": "Frequency Response", "value": "10 Hz – 40,000 Hz"},
        {"name": "Connectivity", "value": "Bluetooth 5.3, 3.5mm Aux, USB-C"},
        {"name": "Battery Life", "value": "40h (ANC on), 60h (ANC off)"},
        {"name": "Weight", "value": "248 grams"},
        {"name": "Warranty", "value": "2 Years Brand Coverage"}
      ]
    }'::jsonb,
    4.8,
    342,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 2. Apex Pulse Smart Watch Ultra
  (
    '22222222-2222-2222-2222-222222222222',
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'Apex Pulse Smart Watch Ultra',
    'apex-pulse-smart-watch',
    'Engineered for endurance and everyday elegance. The Apex Pulse features aerospace titanium enclosure, 100m water resistance, and an uninterrupted 10-day battery life with dual-frequency GPS.',
    8499.00,
    11999.00,
    12,
    ARRAY[
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "Trending",
      "shortDescription": "Always-on sapphire OLED display with titanium casing & advanced ECG sensor.",
      "features": [
        "1.96-inch Always-on Retina OLED display (1500 nits)",
        "Grade 5 Titanium casing with sapphire glass crystal",
        "24/7 Heart Rate, ECG, SpO2 & Sleep Stage tracking",
        "10-Day typical battery endurance",
        "IP68 & 10ATM water resistance up to 100 meters"
      ],
      "specs": [
        {"name": "Display", "value": "1.96-inch AMOLED 410x502"},
        {"name": "Case Material", "value": "Titanium Alloy + Ceramic Back"},
        {"name": "Water Resistance", "value": "10 ATM (100 meters)"},
        {"name": "Battery Life", "value": "Up to 10 days"},
        {"name": "Weight", "value": "52 grams"},
        {"name": "Compatibility", "value": "iOS 14+ & Android 9.0+"}
      ]
    }'::jsonb,
    4.7,
    189,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 3. Aura Slim Mechanical Keyboard
  (
    '33333333-3333-3333-3333-333333333333',
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'Aura Slim Mechanical Keyboard',
    'aura-slim-mechanical-keyboard',
    'A tactile masterpiece designed for seamless switching between Mac and Windows. Features low-profile mechanical Gateron switches housed in CNC aluminum unibody.',
    5999.00,
    7499.00,
    24,
    ARRAY[
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "New",
      "shortDescription": "Ultra-thin aluminum chassis with customizable RGB and tactile hot-swap switches.",
      "features": [
        "Low-profile hot-swappable tactile switches",
        "Connect up to 3 devices via Bluetooth 5.1 & 2.4Ghz dongle",
        "Aircraft-grade CNC machined aluminum top plate",
        "Per-key south-facing RGB backlight"
      ],
      "specs": [
        {"name": "Layout", "value": "75% Compact (84 keys)"},
        {"name": "Switches", "value": "Gateron Low-Profile Brown"},
        {"name": "Battery", "value": "4000mAh rechargeable Li-Ion"},
        {"name": "Keycaps", "value": "Double-shot PBT low profile"}
      ]
    }'::jsonb,
    4.9,
    412,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 4. Verve Studio 4K Mirrorless Camera
  (
    '44444444-4444-4444-4444-444444444444',
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
    'Verve Studio 4K Mirrorless Camera',
    'verve-studio-4k-camera',
    'Engineered for videographers and still photographers alike. The Verve Studio delivers stunning color science, real-time eye autofocus, and 5-axis sensor-shift image stabilization.',
    68999.00,
    79999.00,
    5,
    ARRAY[
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "Sale",
      "shortDescription": "Flagship full-frame sensor capturing 10-bit cinema-grade 4K 120fps video.",
      "features": [
        "24.2 Megapixel Full-Frame BSI CMOS Sensor",
        "Internal 10-bit 4:2:2 4K 120fps video recording",
        "693-point phase detection AF with human/animal tracking",
        "Dual SD UHS-II & CFexpress card slots"
      ],
      "specs": [
        {"name": "Sensor Type", "value": "Full-Frame (35.6 x 23.8 mm)"},
        {"name": "ISO Sensitivity", "value": "100 to 51,200"},
        {"name": "Stabilization", "value": "5-axis In-Body Image Stabilization"},
        {"name": "Screen", "value": "3.0-inch articulating touchscreen"}
      ]
    }'::jsonb,
    4.9,
    88,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 5. SonicPod True Wireless Earbuds
  (
    '55555555-5555-5555-5555-555555555555',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'SonicPod True Wireless Earbuds',
    'sonicpod-wireless-earbuds',
    'Compact in-ear wireless earphones delivering deep bass and crystal clear call quality with 6 environmental noise microphones.',
    3499.00,
    4999.00,
    30,
    ARRAY[
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "Best Seller",
      "shortDescription": "Spatial audio with dynamic head tracking and IPX5 water resistance.",
      "features": [
        "Personalized Spatial Audio",
        "IPX5 sweat and water resistance",
        "32-hour combined battery with wireless charging case"
      ],
      "specs": [
        {"name": "Connectivity", "value": "Bluetooth 5.3"},
        {"name": "Battery Life", "value": "8h earbuds + 24h case"},
        {"name": "Codecs", "value": "AAC, SBC, LDAC"}
      ]
    }'::jsonb,
    4.6,
    512,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 6. NovaBeam Ergonomic Workspace Desk Lamp
  (
    '66666666-6666-6666-6666-666666666666',
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
    'NovaBeam Ergonomic Workspace Desk Lamp',
    'novabeam-desk-lamp',
    'Designed specifically for modern computer desks to reduce eye strain with circadian rhythm auto-adjusting color temperature.',
    2899.00,
    3899.00,
    15,
    ARRAY[
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "New",
      "shortDescription": "Glare-free asymmetric lighting with touch dimming and Qi wireless charging base.",
      "features": [
        "Asymmetric forward optical light design",
        "15W Qi wireless fast charger on pedestal",
        "Stepless color temperature (2700K - 6500K)"
      ],
      "specs": [
        {"name": "Power", "value": "18W LED"},
        {"name": "CRI", "value": "Ra >= 95"},
        {"name": "Material", "value": "Anodized Aluminum"}
      ]
    }'::jsonb,
    4.8,
    94,
    FALSE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 7. Zenith Pro Dual Monitor Arm
  (
    '77777777-7777-7777-7777-777777777777',
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'Zenith Pro Dual Monitor Arm',
    'zenith-pro-monitor-arm',
    'Free up desk real estate and dial in the ergonomic sweet spot with full 360 degree rotation and integrated cable ducts.',
    4499.00,
    5999.00,
    8,
    ARRAY[
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "shortDescription": "Aerospace-grade gas spring arms holding screens up to 32 inches effortlessly.",
      "features": [
        "Holds up to 9kg per arm",
        "Supports VESA 75x75 and 100x100",
        "Includes C-clamp and grommet mount kits"
      ],
      "specs": [
        {"name": "Screen Size Support", "value": "17 to 32 inches"},
        {"name": "Tilt Range", "value": "+90 to -45 deg"},
        {"name": "Swivel Range", "value": "+90 to -90 deg"}
      ]
    }'::jsonb,
    4.7,
    164,
    FALSE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 8. Nomad Minimalist Leather Backpack
  (
    '88888888-8888-8888-8888-888888888888',
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
    'Nomad Minimalist Leather Backpack',
    'nomad-minimalist-leather-backpack',
    'Engineered for tech commuters and digital nomads. Features hidden anti-theft zipper pockets and luggage pass-through strap.',
    4999.00,
    6999.00,
    14,
    ARRAY[
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "Trending",
      "shortDescription": "Full-grain waterproof Italian leather crafted with dedicated 16-inch laptop vault.",
      "features": [
        "Weatherproof YKK AquaGuard zippers",
        "Dedicated suspended 16-inch laptop pocket",
        "Breathable back padding mesh"
      ],
      "specs": [
        {"name": "Capacity", "value": "22 Liters"},
        {"name": "Dimensions", "value": "46 x 31 x 16 cm"},
        {"name": "Weight", "value": "1.1 kg"}
      ]
    }'::jsonb,
    4.9,
    230,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 9. NovaTab Ultra Pro 12.9
  (
    '99999999-9999-9999-9999-999999999999',
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'NovaTab Ultra Pro 12.9',
    'novatab-ultra-pro',
    'The ultimate digital canvas. Ultra-thin profile with desktop-class processing power, magnetic stylus charging, and quad speaker array.',
    54999.00,
    62999.00,
    9,
    ARRAY[
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "New",
      "shortDescription": "120Hz Liquid Retina XDR display with stylus pressure sensing for creators.",
      "features": [
        "120Hz ProMotion mini-LED display",
        "Quad studio speakers with Dolby Atmos",
        "Thunderbolt 4 / USB-C port"
      ],
      "specs": [
        {"name": "Display", "value": "12.9-inch Liquid Retina XDR"},
        {"name": "Storage", "value": "256GB / 512GB NVMe"},
        {"name": "Battery Life", "value": "Up to 12 hours"}
      ]
    }'::jsonb,
    4.8,
    114,
    FALSE,
    TRUE,
    NOW(),
    NOW()
  ),

  -- 10. HyperCharge 140W GaN Travel Adapter
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'HyperCharge 140W GaN Travel Adapter',
    'hypercharge-140w-gan-adapter',
    'Next-gen Gallium Nitride (GaN) technology delivers high power density with 40% cooler operating temperatures.',
    3299.00,
    4299.00,
    42,
    ARRAY[
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1000&q=80'
    ],
    '{
      "badge": "Best Seller",
      "shortDescription": "Pocket-sized GaN III charger capable of fast charging a 16-inch MacBook and phone simultaneously.",
      "features": [
        "3x USB-C ports + 1x USB-A port",
        "PD 3.1 140W single-port output",
        "Foldable plug with worldwide pin adapters"
      ],
      "specs": [
        {"name": "Max Output", "value": "140 Watts"},
        {"name": "Technology", "value": "GaNFast III"},
        {"name": "Dimensions", "value": "75 x 75 x 30 mm"}
      ]
    }'::jsonb,
    4.9,
    290,
    TRUE,
    TRUE,
    NOW(),
    NOW()
  )
ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  stock = EXCLUDED.stock,
  images = EXCLUDED.images,
  specifications = EXCLUDED.specifications,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();
