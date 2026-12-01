require("dotenv").config();
const express = require("express");
const { MongoClient } = require("mongodb");
const app = express();

const PORT = process.env.PORT || 3000;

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
            console.log('http://localhost:3000/')
        });
    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

app.get("/", (req, res) => {
    res.send("BrightPath Learning API is running");
});

app.get("/about", (req, res) => {
    res.send("BrightPath Learning lesson booking service");
});

connectDB();