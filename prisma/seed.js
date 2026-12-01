import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// --- CONTEXTUAL UUIDs FOR SEEDING ---
const ADMIN_ID = "b8152d96-6990-4854-a49c-3ca7da66276e";
const SELLER_PHARMA_ID = "eeb64ff0-8018-44a4-a7b3-dc58e9daf635"; // Store Owner
const SELLER_DIST_ID = "544a7733-1aee-4e36-8af3-640c5f5924d7"; // Distributor Owner
const CUSTOMER_1_ID = "4a4161be-8df5-4cab-a3f8-c10c880efd77";
const CUSTOMER_2_ID = "1b45a442-f6bc-4c39-a3ef-aa01d555a6d5";

// Store IDs
const STORE_BOLE_ID = "89090560-9d87-4889-b74b-66403d888f07";
const STORE_LIFE_ID = "872e3734-0abc-47d9-9cd3-f7b00cb253df";

async function main() {
  console.log(
    "--- Starting Ultra Comprehensive ServiceBook Seeding (UUID Version) ---",
  );

  // 1. CLEAR COLLECTIONS (Reverse Order)
  console.log("Purging database...");
  await prisma.notification.deleteMany({});
  await prisma.analytics.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.chatParticipant.deleteMany({});
  await prisma.chat.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.wishlist.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.orderStatusHistory.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.address.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.variantCombinationValue.deleteMany({});
  await prisma.variantCombination.deleteMany({});
  await prisma.variantValue.deleteMany({});
  await prisma.variantOption.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.brand.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.pharmacy.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.banner.deleteMany({});
  await prisma.staticPage.deleteMany({});
  await prisma.setting.deleteMany({});

  // 2. SEED SYSTEM SETTINGS
  console.log("Seeding settings...");
  await prisma.setting.createMany({
    data: [
      { key: "site_name", value: "ServiceBook ServiceBook", group: "general" },
      { key: "contact_email", value: "admin@ServiceBook.com", group: "general" },
      { key: "currency", value: "ETB", group: "general" },
      { key: "commission_rate", value: "12.0", group: "fees" },
      { key: "allow_guest_checkout", value: "false", group: "checkout" },
    ],
  });

  // 3. SEED USER PROFILES
  console.log("Seeding profiles...");
  await prisma.profile.createMany({
    data: [
      {
        id: ADMIN_ID,
        email: "admin@test.com",
        first_name: "System",
        last_name: "Administrator",
        role: "admin",
      },
      {
        id: SELLER_PHARMA_ID,
        email: "bole_pharma@test.com",
        first_name: "Desta",
        last_name: "Mekonen",
        role: "seller",
      },
      {
        id: SELLER_DIST_ID,
        email: "dist_owner@test.com",
        first_name: "Helen",
        last_name: "Tadesse",
        role: "seller",
      },
      {
        id: CUSTOMER_1_ID,
        email: "abebe@test.com",
        first_name: "Abebe",
        last_name: "Bikila",
        role: "customer",
      },
      {
        id: CUSTOMER_2_ID,
        email: "chala@test.com",
        first_name: "Chala",
        last_name: "Girma",
        role: "customer",
      },
    ],
  });

  // 4. SEED PHARMACIES
  console.log("Seeding stores...");
  await prisma.pharmacy.create({
    data: {
      id: STORE_BOLE_ID,
      user_id: SELLER_PHARMA_ID,
      pharmacy_name: "Bole Meds Pharmacy",
      pharmacy_slug: "bole-meds",
      business_address: "Bole Road, Near Airport",
      business_phone: "+251 911 001122",
      approval_status: "approved",
      rating: 4.9,
      total_orders: 156,
      total_revenue: 450000.0,
    },
  });

  await prisma.pharmacy.create({
    data: {
      id: STORE_LIFE_ID,
      user_id: SELLER_DIST_ID,
      pharmacy_name: "LifeGuard Distribution",
      pharmacy_slug: "lifeguard-dist",
      business_address: "Piassa, Church Street",
      business_phone: "+251 911 334455",
      approval_status: "approved",
      rating: 4.7,
      total_orders: 89,
      total_revenue: 1250000.0,
    },
  });

  // 5. SEED CATEGORIES & BRANDS
  console.log("Seeding taxonomy...");
  const catMeds = await prisma.category.create({
    data: { name: "Prescription Drugs", status: "active" },
  });
  const catOTC = await prisma.category.create({
    data: { name: "OTC Medicines", status: "active" },
  });
  const catVits = await prisma.category.create({
    data: { name: "Supplements", status: "active" },
  });

  const brandPfizer = await prisma.brand.create({
    data: { name: "Pfizer", slug: "pfizer" },
  });
  const brandBayer = await prisma.brand.create({
    data: { name: "Bayer", slug: "bayer" },
  });

  // 6. SEED PRODUCTS
  console.log("Seeding products...");
  // Product 1: Simple Med
  const p1 = await prisma.product.create({
    data: {
      pharmacy: { connect: { id: STORE_BOLE_ID } },
      category: { connect: { id: catMeds.id } },
      brand: { connect: { id: brandPfizer.id } },
      name: "Lipitor 20mg",
      slug: "lipitor-20mg",
      description: "Used to lower cholesterol.",
      price: 1200.0,
      quantity: 45,
      approval_status: "approved",
      is_published: true,
      sold_count: 12,
      rating: 4.8,
    },
  });

  // Product 2: Variant Med
  const p2 = await prisma.product.create({
    data: {
      pharmacy: { connect: { id: STORE_BOLE_ID } },
      category: { connect: { id: catOTC.id } },
      name: "Aspirin High Relief",
      slug: "aspirin-high-relief",
      description: "Fast acting pain relief.",
      price: 45.0,
      quantity: 500,
      approval_status: "approved",
      is_featured: true,
      is_published: true,
      sold_count: 340,
      rating: 4.5,
    },
  });

  // Variants for Aspirin
  const vOpt = await prisma.variantOption.create({
    data: { product_id: p2.id, option_name: "Pack Size", option_position: 1 },
  });
  const vVal10 = await prisma.variantValue.create({
    data: {
      variant_option_id: vOpt.id,
      value_name: "10 Tablets",
      value_position: 1,
    },
  });
  const vVal50 = await prisma.variantValue.create({
    data: {
      variant_option_id: vOpt.id,
      value_name: "50 Tablets",
      value_position: 2,
    },
  });

  const vComb1 = await prisma.variantCombination.create({
    data: {
      product_id: p2.id,
      sku: "ASP-10T",
      price: 45.0,
      stock_quantity: 200,
    },
  });
  const vComb2 = await prisma.variantCombination.create({
    data: {
      product_id: p2.id,
      sku: "ASP-50T",
      price: 180.0,
      stock_quantity: 300,
    },
  });

  await prisma.variantCombinationValue.createMany({
    data: [
      { variant_combination_id: vComb1.id, variant_value_id: vVal10.id },
      { variant_combination_id: vComb2.id, variant_value_id: vVal50.id },
    ],
  });

  // Product 3: Boosted Vitamin from Distributor
  const p3 = await prisma.product.create({
    data: {
      pharmacy: { connect: { id: STORE_LIFE_ID } },
      category: { connect: { id: catVits.id } },
      name: "Ultra Vitamin C 1000mg",
      slug: "ultra-vit-c-1000mg",
      description: "Immune support formula.",
      price: 350.0,
      quantity: 1000,
      approval_status: "approved",
      is_boosted: true,
      is_published: true,
      sold_count: 85,
      rating: 4.9,
    },
  });

  // 7. SEED ADDRESSES & ORDERS
  console.log("Seeding customer interactions...");
  const addr1 = await prisma.address.create({
    data: {
      user_id: CUSTOMER_1_ID,
      full_name: "Abebe Bikila Residence",
      phone_number: "+251 944 112233",
      address_line1: "House #45, Near Airport",
      city: "Addis Ababa",
      is_default: true,
      type: "home",
    },
  });

  // Order 1: Completed
  const order1 = await prisma.order.create({
    data: {
      order_number: "ORD-UUID-001",
      user_id: CUSTOMER_1_ID,
      address_id: addr1.id,
      subtotal: 1245.0,
      total_amount: 1300.0,
      payment_method: "Chapa",
      payment_status: "paid",
      order_status: "delivered",
      paid_at: new Date(),
      delivered_at: new Date(),
    },
  });

  await prisma.orderItem.createMany({
    data: [
      {
        order_id: order1.id,
        product_id: p1.id,
        pharmacy_id: STORE_BOLE_ID,
        quantity: 1,
        price_at_purchase: 1200.0,
      },
      {
        order_id: order1.id,
        product_id: p2.id,
        pharmacy_id: STORE_BOLE_ID,
        variant_combination_id: vComb1.id,
        quantity: 1,
        price_at_purchase: 45.0,
      },
    ],
  });

  await prisma.payment.create({
    data: {
      order_id: order1.id,
      transaction_id: "TXN_UUID_999",
      amount: 1300.0,
      status: "success",
      paid_at: new Date(),
    },
  });

  // 8. SEED CHATS & MESSAGES
  console.log("Seeding communications...");
  const chat1 = await prisma.chat.create({});
  await prisma.chatParticipant.createMany({
    data: [
      { chat_id: chat1.id, user_id: CUSTOMER_1_ID },
      { chat_id: chat1.id, user_id: SELLER_PHARMA_ID },
    ],
  });

  await prisma.message.createMany({
    data: [
      {
        chat_id: chat1.id,
        sender_id: CUSTOMER_1_ID,
        content: "Is Lipitor currently in stock?",
      },
      {
        chat_id: chat1.id,
        sender_id: SELLER_PHARMA_ID,
        content: "Yes, we have 45 units available.",
      },
    ],
  });

  // 9. SEED REVIEWS & ANALYTICS
  console.log("Seeding analytical data...");
  await prisma.review.create({
    data: {
      product_id: p1.id,
      user_id: CUSTOMER_1_ID,
      rating: 5,
      comment: "Excellent quality and packaging.",
    },
  });

  await prisma.analytics.createMany({
    data: [
      {
        pharmacy_id: STORE_BOLE_ID,
        type: "sale",
        amount: 1200.0,
        order_id: order1.id,
        date: new Date(),
      },
      {
        pharmacy_id: STORE_BOLE_ID,
        type: "revenue",
        amount: 45.0,
        order_id: order1.id,
        date: new Date(),
      },
    ],
  });

  // 10. NOTIFICATIONS
  await prisma.notification.createMany({
    data: [
      {
        user_id: SELLER_PHARMA_ID,
        title: "Order Received",
        message: "You have a new order: ORD-UUID-001",
        related_id: order1.id,
        related_type: "order",
      },
      {
        user_id: ADMIN_ID,
        title: "New Seller Approved",
        message: "LifeGuard Distribution is now active.",
        type: "approval",
      },
    ],
  });

  console.log("--- Ultra Seeding Completed Successfully! ---");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
