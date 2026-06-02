import mongoose from "mongoose";

/** Укажите свою строку подключения к MongoDB Atlas или локальной базе. */
export const MONGODB_URI = "";

export async function connectDb() {
	if (mongoose.connection.readyState >= 1) return;
	await mongoose.connect(MONGODB_URI);
}
