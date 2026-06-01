import mongoose from "mongoose";

/** Укажите свою строку подключения к MongoDB Atlas или локальной базе. */
export const MONGODB_URI =
	"mongodb+srv://grechkindanil322_db_user:fh57jLKnuG9evHMj@cluster0.ohuxdqj.mongodb.net/?appName=Cluster0";

export async function connectDb() {
	if (mongoose.connection.readyState >= 1) return;
	await mongoose.connect(MONGODB_URI);
}
