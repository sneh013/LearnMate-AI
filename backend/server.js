 import dotenv from 'dotenv';
 dotenv.config();
 
 import express from 'express';
 import cors from 'cors';
 import path from 'path';
 import { fileURLToPath } from 'url';
 import connectDB from './config/db.js';
 import errorHandler from './middleware/errorHandler.js';
 import authRoutes from './routes/authRoutes.js';
  import documentRoutes from './routes/documentRoutes.js';
  
import flashcardRoutes from './routes/flashcardRoutes.js';
 import aiRoutes from './routes/aiRoutes.js';
 import progressRoutes from './routes/progressRoutes.js';
 import quizRoutes from './routes/quizRoutes.js';



    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const app = express();

    connectDB();

    app.use(
        cors({
            origin: '*',
            methods: ['GET', 'POST', 'PUT', 'DELETE'],
            allowedHeaders: ['Content-Type', 'Authorization'],
            credentials: true,
        })
    ); 

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));


    app.get('/uploads/:filename', (req, res) => {
        const safeFilename = path.basename(req.params.filename);
        res.sendFile(path.join(__dirname, 'uploads', 'documents', safeFilename), (err) => {
            if (err) {
                res.status(404).json({
                    success: false,
                    error: 'Route not found',
                    statusCode: 404,
                });
            }
        });
    });
    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
    // Backward compatibility for older records saved as /uploads/<filename>.
    app.use('/uploads', express.static(path.join(__dirname, 'uploads/documents')));


    app.use('/api/auth',authRoutes)
    app.use('/api/documents',documentRoutes)
     app.use('/api/flashcards',flashcardRoutes)
     app.use('/api/ai', aiRoutes);
     app.use('/api/quizzes', quizRoutes);
      app.use('/api/progress', progressRoutes);


    app.use(errorHandler);  

    //404 handler
    app.use((req,res)=>{
        res.status(404).json({
            success: false,
            error: 'Route not found',
            statusCode: 404
        });
    });

    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => {
        console.log(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });

    process.on('unhandledRejection', (err) => {
        console.error(`Error: ${err.message}`);
        process.exit(1);
    });


