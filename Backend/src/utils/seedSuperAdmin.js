const User = require("../models/User");

// Creates the first admin on startup when SUPERADMIN_EMAIL and
// SUPERADMIN_PASSWORD are set. There is deliberately no fallback password:
// a default committed to the repo would become a known login on any fresh
// database. Existing users are never modified.
const seedSuperAdmin = async () => {
  const adminEmail = (process.env.SUPERADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.SUPERADMIN_PASSWORD || "";
  if (!adminEmail || !adminPassword) return;

  try {
    const adminUser = await User.findOne({ email: adminEmail });

    if (adminUser) {
      console.log(`[Seed] Super admin (${adminEmail}) already exists. Skipping creation.`);
    } else {
      await User.create({
        name: "Super Admin",
        email: adminEmail,
        password: adminPassword,
        role: "admin",
        status: "active",
      });
      console.log(`[Seed] Super admin (${adminEmail}) created successfully!`);
    }
  } catch (error) {
    console.error("[Seed] Error seeding super admin:", error);
  }
};

module.exports = seedSuperAdmin;
