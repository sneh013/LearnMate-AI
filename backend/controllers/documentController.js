import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import { extractTextFromPDF } from '../utils/pdfParser.js';
import { chunkText} from '../utils/textChunker.js';
import fs from 'fs/promises';
import mongoose from 'mongoose';

// @desc Upload a document
// @route POST /api/documents/upload
// @access Private
export const uploadDocument = async (req, res, next) => {
    try {
        if(!req.file){
            return res.status(400).json({
                success: false,
                error: 'No file uploaded',
                statusCode: 400,
            });
        }
        const {title} = req.body;

        if(!title) {
            await fs.unlink(req.file.path);
            return res.status(400).json({
                success: false,
                error: 'Title is required',  
                statusCode: 400,
            });
        }

        const fileUrl = `/uploads/documents/${req.file.filename}`;

        const document = await Document.create({
            userId: req.user._id,
            title,
            fileName: req.file.originalname,
            filePath: fileUrl,
            fileSize: req.file.size,
            status: "processing"
        });

        processPDF(document._id, req.file.path).catch(err =>{
            console.error('Error processing PDF:', err);
        });
        res.status(201).json({
            success: true,
            data: document,
            message: 'Document uploaded successfully, processing started',
        });
    } catch (error) {
        if(req.file){
            await fs.unlink(req.file.path).catch(() => {});
        }
        next(error);
    }
};


const processPDF = async (documentId, filePath) => {
    try{
        const { text } = await extractTextFromPDF(filePath);
       
        const chunks = chunkText(text, 500, 50);

        await Document.findByIdAndUpdate(documentId, { 
            extractedText: text,
            chunks: chunks,
            status: 'completed'
         });

         console.log(`Document ${documentId} processed successfully`);
    } catch(error){
        console.error(`Error processing document ${documentId}:`, error);

        await Document.findByIdAndUpdate(documentId, { 
            status: 'failed'
        });
    }
};
// @desc Get all documents for the authenticated user
// @route GET /api/documents
// @access Private
export const getDocuments = async (req, res, next) => {
   try {
    const Documents = await Document.aggregate([
        {
            $match: { userId: new mongoose.Types.ObjectId(req.user._id) }
        },
        {
            $lookup: {
                from: 'flashcards',
                localField: '_id',
                foreignField: 'documentId',
                as: 'flashcards'
            }
        },
        {
            $lookup: {
                from: 'quizzes',
                localField: '_id',
                foreignField: 'documentId',
                as: 'quizzes'
            }
         },
         {
            $addFields: {
                flashcardCount: {$size: '$flashcards' },
                quizCount: {$size: '$quizzes' },

            }
        },
        {
            $project: {
                extractedText: 0,
                
                flashcards: 0,
                quizzes: 0,
            }
        },
        {
            $sort : { createdAt: -1 }

        }
    ]);

    res.status(200).json({
        success: true,
        count: Documents.length,
        data: Documents,
    });
    } catch (error) {
        
        next(error);
    }
};  

// @desc Get a single document by ID
// @route GET /api/documents/:id
// @access Private
export const getDocument = async (req, res, next) => {
     try {
       const document = await Document.findOne({
        _id: req.params.id,
        userId: req.user._id
       }) 
       if(!document){
        return res.status(404).json({
            success: false,
            error: 'Document not found',
            statusCode: 404,
        });
       }

       const flashcardCount = await Flashcard.countDocuments({ documentId: document._id, userId: req.user._id});
       const quizCount = await Quiz.countDocuments({ documentId: document._id, userId: req.user._id});

       //update last accessed
       document.lastAccessed = Date.now();
       await document.save();

       //combine document data with counts
       const documentData = document.toObject();
       documentData.flashcardCount = flashcardCount;
         documentData.quizCount = quizCount;
         res.status(200).json({
            success: true,
            data: documentData,
        });
    } catch (error) {
        
        next(error);
    }
};

// @desc Delete a document by ID
// @route DELETE /api/documents/:id
// @access Private
export const deleteDocument = async (req, res, next) => {
     try {
        const document = await Document.findOne({
            _id : req.params.id,
            userId: req.user._id
        })

        if(!document){
            return res.status(404).json({
                success: false,
                error: 'Document not found',
                statusCode: 404,
            });
        }
        // Delete file from filesystem 
       const fileNameFromPath = document.filePath?.split('/').pop();
       if (fileNameFromPath) {
        await fs.unlink(`uploads/documents/${fileNameFromPath}`).catch(() => {});
       }

        // Delete document from database
        await Document.deleteOne({ _id: document._id });
        res.status(200).json({
            success: true,
            message: 'Document deleted successfully',
        });
    } catch (error) {
        
        next(error);
    }
};

