import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors"


import problemRoutes from "./routes/problems.routes.js";
import authRoute from "./routes/auth.routes.js";
import executeCodeRoutes from "./routes/executeCode.routes.js"
import playlistRoutes from "./routes/playlist.routes.js"
import submissionRoutes from "./routes/submission.routes.js"

dotenv.config();

const app = express();


app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://leet-lab-production-acf7ca94.up.railway.app",
    ],
    credentials: true,
  })
);


app.use(cookieParser());
app.use(express.json());




app.get("/", (req, res) => {
    res.json({ message: "Hello, World! ❤️" });
});

app.use("/api/v1/auth",authRoute);
app.use("/api/v1/problems",problemRoutes);
app.use("/api/v1/execute-code" , executeCodeRoutes)
app.use("/api/v1/submissions" , submissionRoutes)
app.use("/api/v1/playlist" , playlistRoutes)

app.listen(process.env.PORT,()=>{
    console.log("Server is running on port 8080");
})