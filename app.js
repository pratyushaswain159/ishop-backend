const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const connectionString = "mongodb://127.0.0.1:27017";
const app = express();

app.use(cors());
app.use(express.urlencoded({
    extended:true
}))
app.use(express.json());

let client;

// Create MongoDB connection once
async function connectDB() {
    try {
        client = new MongoClient(connectionString);
        await client.connect();
        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.error("Database Connection Failed:", error);
        process.exit(1); // Stop server if DB fails
    }
}

app.get("/getUsers", async (req, res) => {
    try {
        const database = client.db("reactdb");
        const users = await database.collection("tblusers").find({}).toArray();
        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({
            message: "Error fetching users",
            error: error.message
        });
    }
});

app.post("/registerUser", async (req, res) => {
    try {
        // Validate request body
        if (!req.body.userId || !req.body.userName || !req.body.password) {
            return res.status(400).json({
                message: "Required fields are missing"
            });
        }

        const userdetails = {
            userId: req.body.userId,
            userName: req.body.userName,
            password: req.body.password,
            age: req.body.age ? parseInt(req.body.age) : null,
            mobile: req.body.mobile,
            subscribed: (req.body.subscribed == "true") ? true : false

        };

        const database = client.db("reactdb");

        const result = await database.collection("tblusers").insertOne(userdetails);
        console.log("record inserted");

        res.status(201).json({
            message: "User inserted successfully",
            insertedId: result.insertedId
        });

    } catch (error) {
        console.error("Error inserting user:", error);
        res.status(500).json({
            message: "Error inserting user",
            error: error.message
        });
    }
});
app.get("/getProducts", async (req, res) => {
    try {
        const database = client.db("reactdb");
        const products = await database.collection("tblproducts").find({}).toArray();
        res.status(200).json(products);
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({
            message: "Error fetching products",
            error: error.message
        });
    }
});
app.get("/getProducts/:id", async (req, res) => {
    try {
        let productId=parseInt(req.params.id);
        const database = client.db("reactdb");
        const products = await database.collection("tblproducts").find({id:productId}).toArray();
        res.status(200).json(products);
    } catch (error) {
        console.error("Error fetching that particular products:", error);
        res.status(500).json({
            message: "Error fetching that particular products",
            error: error.message
        });
    }
});
app.get("/getCategories", async (req, res) => {
    try {
        const database = client.db("reactdb");
        const categories = await database.collection("tblcategories").find({}).toArray();
        res.status(200).json(categories);
    } catch (error) {
        console.error("Error fetching categories:", error);
        res.status(500).json({
            message: "Error fetching categories",
            error: error.message
        });
    }
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unexpected Error:", err.stack);
    res.status(500).json({
        message: "Something went wrong!",
        error: err.message
    });
});



// Handle server errors
async function startServer() {
    await connectDB();
    app.listen(5000, () => {
        console.log("Server started: http://localhost:5000");
    });
}

startServer();
