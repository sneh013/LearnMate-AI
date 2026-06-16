import Document from "../models/Document.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import ChatHistory from "../models/ChatHistory.js";
import * as geminiService from '../utils/geminiService.js';
import { findRelevantChunks } from "../utils/textChunker.js";

//@desc  generate flashcard from document

export const generateFlashcards = async (req, res, next) => {
    try {
        const {documentId, count = 10} =req.body;
        
        if(!documentId){
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId',
                statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'completed'
        });
        if(!document){
              return res.status(404).json({
                success: false,
                error: 'Document not found or not ready',
                statusCode: 404
            });
        }
        const cards = await geminiService.generateFlashcards(
            document.extractedText,
            parseInt(count)
        );
        //save database
        const flashcardSet = await Flashcard.create({
            userId: req.user._id,
            documentId: document._id,
            cards: cards.map(card => ({
                question: card.question,
                answer: card.answer,
                difficulty: card.difficulty,
                reviewCount: 0,
                isStarred: false
            }))
        });
        res.status(201).json({
            success: true,
            data: flashcardSet,
            message: 'Flasgcards generated successfully'
        });
         
    }
    catch (error) {
        next(error);
    }
};

//@desc. Generate quiz from document
export const generateQuiz = async (req, res, next) => {
    try {
        const {documentId, numQuestions = 5, title} = req.body;

        if(!documentId){
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId',
                statusCode: 400
            });
        }
        const document =await Document.findOne({
            _id : documentId,
            userId: req.user._id,
            status: 'completed'
        });
        if(!document){
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready',
                statusCode: 404
            });
        }

        // generate quiz using gemini
        const questions = await geminiService.generateQuiz(
            document.extractedText,
            parseInt(numQuestions),
        );
        //save the database
        const quiz = await Quiz.create({
            userId: req.user._id,
            documentId: document._id,
            title: title || `${document.title} - Quiz`,
            questions: questions,
            totalQuestions: questions.length,
            userAnswers: [],
            score: 0
        });
        res.status(201).json({
            success: true,
            data: quiz,
            message: 'Quiz generated successfully'
        });
    }
    catch (error) {
        next(error);
    }
};

//@desc. Generate summary from document
export const generateSummary = async (req, res, next) => {
    try {
        const {documentId} = req.body;

        if(!documentId){
            return res.status(400).json({
                success : false,
                error: 'please provide documentId',
                statusCode: 400
            })
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'completed'
        });

        if(!document){
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready',
                statusCode: 404
            });
        }

        //generate summary using gemini
        const summary = await geminiService.generateSummary(document.extractedText);

        res.status(200).json({
            success: true,
            data: {
                documentId: document._id,
                title: document.title,
                summary
            },
            message: 'Summary generated successfully'
        });
    }
    catch (error) {
        next(error);
    }
};

//@desc. Chat with document
export const chat = async (req, res, next) => {
    try {
        const { documentId, question} = req.body;
        if(!documentId || !question){
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId and question',
                statusCode: 400

            });
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'completed'
        });
        if(!document){
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready',
                statusCode: 404
            });
        }
        //find relevant chunks
        const relevantChunks = findRelevantChunks(document.chunks, question, 3);
        const chunkIndices = relevantChunks.map(c => c.chunkIndex);

        //get or create chat history 
        let chatHistory = await ChatHistory.findOne({
            userId: req.user._id,
            documentId: document._id
        });
        if(!chatHistory){
            chatHistory = await ChatHistory.create({
                userId: req.user.id,
                documentId: document._id,
                messages: []
            });
        }

        //generate response using gemini
        const answer = await geminiService.chatWithContext(question, relevantChunks);

        //save converstation
        chatHistory.messages.push(
            {
                role: 'user',
                content: question,
                timestamp: new Date(),
                relevantChunks: []
            },
            {
                role: 'assistant',
                content: 'answer',
                timestamp: new Date(),
                relevantChunks: chunkIndices
            }
        );
        await chatHistory.save();

        res.status(200).json({
            success: true,
            data: {
                question,
                answer,
                relevantChunks: chunkIndices,
                chatHistoryId: chatHistory._id
            },
            message: 'Response generated successfully'
        });
    }
    catch (error) {
        next(error);
    }
};

//@desc. Explain a concept from the document
export const explainConcept = async (req, res, next) => {
    try {
        const { documentId, concept} = req.body;

        if(!documentId || !concept){
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId and concept',
                statusCode: 400
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'completed'
        });
        if(!document){
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready',
                statusCode: 404
            });
        }
        //find relevant chunks for the cocept 
        const relevantChunks = findRelevantChunks(document.chunks, concept, 3);
        const context = relevantChunks.map(c => c.content).join('\n\n');

        //generate explanation using gemini
        const explanation = await geminiService.explainConcept(concept, context);

        res.status(200).json({
            success: true,
            data: {
                concept,
                explanation,
                relevantChunks : relevantChunks.map(c => c.chunkIndex)
            },
            message: 'Explanation generated successfully'
        });
    }
    catch (error) {
        next(error);
    }
};

//@desc. Get chat history for a document
export const getChatHistory = async (req, res, next) => {
    try{
        const { documentId } = req.params;

        if(!documentId){
            return res.status(400).json({
                success: false,
                error: 'Please provide documentId',
                statusCode: 400

            });
        }
        const chatHistory = await ChatHisatory.findOne({
            userId: req.user._id,
            documentId: documentId
        }).select('messages');

        if(!chatHistory){
            return res.status(200).json({
                success: true,
                data: [], //Return an empty array if not chat history found 
                message: 'no chat history found for this document'
            });
        }
        res.status(200).json({
            success: true,
            data: chatHistory.message,
            message: 'Chat History retrieved successfully'
        })
    }catch (error) {
        next(error);
    }
};

// //@desc. Delete chat history for a document
// export const deleteChatHistory = async (req, res, next) => {
//     try {
//     }catch (error) {
//         next(error);
//     }
// };

// //@desc. Toggle star on a flashcard
// export const toggleStarFlashcard = async (req, res, next) => {
//      try {
//      }
//         catch (error) {
//         next(error);    }
// };
