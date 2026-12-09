import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5000"]
}));

app.use(express.json());

const PORT = Number(process.env.PORT) || 5000;

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Local AI Knowledge Assistant API"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});