
import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 4000;

const startServer = async (): Promise<void> => {
  try {
    app.listen(PORT, () => {
      console.log(`CRM server running on http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (error) {
    console.error("Failed to start CRM server:", error);
    process.exit(1);
  }
};

startServer();
