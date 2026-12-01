require("dotenv").config();
const cors = require("cors");
const express = require("express");
const { MongoClient } = require("mongodb");
const app = express();

const PORT = process.env.PORT || 3001;

const client = new MongoClient(process.env.MONGODB_URI);

const db = client.db("brightpath");
const lessonsCollection = db.collection("lessons");
const ordersCollection = db.collection("orders");

async function connectDB() {
    try {
        await client.connect();
        console.log("Connected to MongoDB");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}/`)
        });
    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.use(express.json());

app.use("/images", express.static("images"));

app.use("/images", (req, res) => {
    res.status(404).send("Image not found");
});

app.get("/", (req, res) => {
    res.send("BrightPath Learning API is running");
});

app.get("/about", (req, res) => {
    res.send("BrightPath Learning lesson booking service");
});

connectDB();