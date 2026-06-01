import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User ?? mongoose.model("User", UserSchema);
