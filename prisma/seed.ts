import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Hapus data lama
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();

  // Hash password
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync("admin123", salt);

  console.log("Hash generated:", hashedPassword.substring(0, 20) + "...");

  // Users
  await prisma.user.create({
    data: { username: "superadmin", password: hashedPassword, namaLengkap: "Super Administrator", role: "SUPER_ADMIN", status: "AKTIF" },
  });
  await prisma.user.create({
    data: { username: "admin.rm", password: hashedPassword, namaLengkap: "Admin Gudang RM", role: "ADMIN_RM", status: "AKTIF" },
  });
  await prisma.user.create({
    data: { username: "supervisor", password: hashedPassword, namaLengkap: "Supervisor Produksi", role: "SUPERVISOR_PRODUKSI", status: "AKTIF" },
  });
  await prisma.user.create({
    data: { username: "admin.fg", password: hashedPassword, namaLengkap: "Admin Gudang FG", role: "ADMIN_FG", status: "AKTIF" },
  });
  await prisma.user.create({
    data: { username: "manager", password: hashedPassword, namaLengkap: "Manager Approval", role: "MANAGER", status: "AKTIF" },
  });

  // System Settings
  const defaultSettings = [
    { key: "namaPerusahaan", value: "CemTrack Industries", group: "sistem" },
    { key: "alamat", value: "Jl. Industri No. 1, Semarang", group: "sistem" },
    { key: "telepon", value: "024-123456", group: "sistem" },
    { key: "email", value: "admin@cemtrack.co.id", group: "sistem" },
    { key: "tahunBerdiri", value: "2025", group: "sistem" },
    { key: "stokMinimumAlert", value: "true", group: "notifikasi" },
    { key: "approvalAlert", value: "true", group: "notifikasi" },
    { key: "loginAlert", value: "false", group: "notifikasi" },
    { key: "emailNotif", value: "false", group: "notifikasi" },
    { key: "sessionTimeout", value: "8", group: "keamanan" },
    { key: "maxLoginAttempt", value: "5", group: "keamanan" },
    { key: "requireStrongPassword", value: "true", group: "keamanan" },
  ];

  for (const setting of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("✅ Seeding selesai!");
  console.log("Username: superadmin | Password: admin123");
  console.log("Username: admin.rm   | Password: admin123");
  console.log("Username: supervisor | Password: admin123");
  console.log("Username: admin.fg   | Password: admin123");
  console.log("Username: manager    | Password: admin123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());