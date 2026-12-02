require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

const validateEnv = () => {
    const invalid = [];

    if (!process.env.MONGO_URI || !/^mongodb(\+srv)?:\/\//.test(process.env.MONGO_URI)) {
        invalid.push("MONGO_URI");
    }

    if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET.includes("replace_with") ||
        process.env.JWT_SECRET.length < 32
    ) {
        invalid.push("JWT_SECRET");
    }

    if (invalid.length > 0) {
        throw new Error(`Invalid or missing environment variables: ${invalid.join(", ")}`);
    }
};

const startServer = async () => {
    try {
        validateEnv();

        await connectDB();

        const PORT = process.env.PORT || 5003;

        app.listen(PORT, () => {
            console.log("delivery service server is running succesfully", PORT);
        });

    } catch (err) {
        console.error("failed to connect server", err);

        process.exit(1);
    }
};

startServer();
