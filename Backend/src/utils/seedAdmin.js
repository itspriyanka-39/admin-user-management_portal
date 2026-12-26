
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await User.findOneAndUpdate(
      { email: "admin@gmail.com" },
      {
        $set: {
          name: "Admin",
          email: "admin@gmail.com",
          phone: "9999999999",
          password: hashedPassword,
          role: "admin",
          status: "Active",
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log("Admin account created/updated successfully");
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
