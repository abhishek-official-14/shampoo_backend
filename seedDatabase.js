// seedDatabase.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./src/models/User');
const Product = require('./src/models/Product');

const sampleProducts = [
  {
    name: "Hydrating Shampoo",
    description: "Deeply hydrates and nourishes dry, damaged hair with natural oils and vitamins. Sulfate-free formula for gentle cleansing.",
    price: 24.99,
    originalPrice: 29.99,
    category: "shampoo",
    hairType: ["dry", "damaged", "curly", "color-treated"],
    concerns: ["frizz", "dryness", "damage", "split-ends"],
    ingredients: [
      "Aloe Vera Leaf Juice",
      "Coconut Oil",
      "Argan Oil", 
      "Vitamin E",
      "Biotin",
      "Keratin",
      "Jojoba Oil",
      "Chamomile Extract"
    ],
    howToUse: [
      "Wet hair thoroughly with warm water",
      "Apply quarter-sized amount to palm",
      "Massage into scalp for 2-3 minutes",
      "Work through to ends",
      "Rinse thoroughly"
    ],
    benefits: ["Deep Hydration", "Damage Repair", "Frizz Control", "Strength Restoration"],
    stock: 150,
    images: [{
      url: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
      public_id: "shampoo-1"
    }],
    rating: 4.8,
    numReviews: 128,
    isFeatured: true,
    isActive: true
  },
  {
    name: "Volumizing Shampoo",
    description: "Adds body and bounce to fine, flat hair without weighing it down. Contains bamboo extract for natural volume.",
    price: 22.99,
    category: "shampoo",
    hairType: ["fine", "flat", "thin"],
    concerns: ["volume", "limp hair"],
    ingredients: [
      "Bamboo Extract",
      "Ginseng",
      "Biotin",
      "Pea Protein",
      "Nettle Extract",
      "Rosemary Oil"
    ],
    howToUse: [
      "Apply to wet hair",
      "Focus on roots for maximum volume",
      "Massage gently",
      "Rinse completely"
    ],
    benefits: ["Adds Volume", "Strengthens Roots", "Thickens Hair"],
    stock: 120,
    images: [{
      url: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
      public_id: "shampoo-2"
    }],
    rating: 4.6,
    numReviews: 94,
    isFeatured: true,
    isActive: true
  },
  {
    name: "Anti-Dandruff Shampoo",
    description: "Effectively treats dandruff and soothes itchy scalp with tea tree oil and zinc pyrithione.",
    price: 26.99,
    originalPrice: 32.99,
    category: "shampoo",
    hairType: ["oily", "normal"],
    concerns: ["dandruff", "scalp health", "itchiness"],
    ingredients: [
      "Tea Tree Oil",
      "Zinc Pyrithione",
      "Salicylic Acid",
      "Aloe Vera",
      "Peppermint Oil"
    ],
    howToUse: [
      "Apply to wet scalp",
      "Leave for 3-5 minutes",
      "Massage thoroughly",
      "Rinse well",
      "Use twice weekly"
    ],
    benefits: ["Dandruff Control", "Scalp Soothing", "Oil Balance"],
    stock: 90,
    images: [{
      url: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
      public_id: "shampoo-3"
    }],
    rating: 4.5,
    numReviews: 76,
    isFeatured: false,
    isActive: true
  },
  {
    name: "Color Protection Shampoo",
    description: "Protects color-treated hair from fading while adding shine and smoothness.",
    price: 28.99,
    category: "shampoo",
    hairType: ["color-treated", "dry", "damaged"],
    concerns: ["color fading", "dryness", "damage"],
    ingredients: [
      "UV Filters",
      "Argan Oil",
      "Sunflower Seed Oil",
      "Vitamin C",
      "Silk Proteins"
    ],
    howToUse: [
      "Use after coloring",
      "Apply evenly",
      "Leave for 2 minutes",
      "Rinse with cool water"
    ],
    benefits: ["Color Protection", "Adds Shine", "Prevents Fading"],
    stock: 110,
    images: [{
      url: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
      public_id: "shampoo-4"
    }],
    rating: 4.7,
    numReviews: 63,
    isFeatured: true,
    isActive: true
  },
  {
    name: "Repairing Conditioner",
    description: "Deep conditioning treatment for severely damaged hair. Restores elasticity and softness.",
    price: 29.99,
    category: "conditioner",
    hairType: ["damaged", "dry", "color-treated"],
    concerns: ["damage", "split-ends", "dryness"],
    ingredients: [
      "Keratin",
      "Shea Butter",
      "Mango Butter",
      "Avocado Oil",
      "Panthenol"
    ],
    howToUse: [
      "Apply after shampooing",
      "Focus on ends",
      "Leave for 5-7 minutes",
      "Rinse thoroughly"
    ],
    benefits: ["Deep Repair", "Split End Prevention", "Moisture Lock"],
    stock: 85,
    images: [{
      url: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
      public_id: "conditioner-1"
    }],
    rating: 4.9,
    numReviews: 142,
    isFeatured: true,
    isActive: true
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
    const adminUser = await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@purelocks.com',
      password: hashedPassword,
      role: 'admin',
      isActive: true
    });
    console.log('Admin user created:', adminUser.email);

    // Create test user
    const userPassword = await bcrypt.hash('Test@123', 12);
    const testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: userPassword,
      role: 'user',
      phone: '9876543210',
      address: {
        street: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India'
      },
      isActive: true
    });
    console.log('Test user created:', testUser.email);

    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log(`Inserted ${sampleProducts.length} products`);

    // Display sample data
    const products = await Product.find();
    console.log('\nSample Products:');
    products.forEach(p => {
      console.log(`- ${p.name}: ₹${p.price} (Stock: ${p.stock})`);
    });

    console.log('\nDatabase seeded successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin:', process.env.ADMIN_EMAIL || 'admin@purelocks.com');
    console.log('Password:', process.env.ADMIN_PASSWORD || 'admin123');
    console.log('\nTest User: test@example.com');
    console.log('Password: Test@123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;