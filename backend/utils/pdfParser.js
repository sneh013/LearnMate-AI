import fs from 'fs/promises';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

export const extractTextFromPDF = async (filePath) => {
    try {

        const dataBuffer = await fs.readFile(filePath);

        const pdf = await pdfjsLib.getDocument({
            data: new Uint8Array(dataBuffer)
        }).promise;

        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {

            const page = await pdf.getPage(i);

            const textContent = await page.getTextContent();

            const pageText = textContent.items
                .map(item => item.str)
                .join(' ');

            fullText += pageText + '\n';
        }

        console.log("PDF TEXT:", fullText);

        return {
            text: fullText,
            numPages: pdf.numPages,
            info: {},
        };

    } catch (error) {

        console.error('Error extracting text from PDF:', error);

        throw new Error('Failed to extract text from PDF');
    }
};

// import fs from 'fs/promises';
// import {PDFParse} from 'pdf-parse';


// /**
//  * Extract text content from a PDF file.
//  * @param {string} filePath - The path to the PDF file.
//  * @returns {Promise<{text: string, numPages: number}>} - 
//  */

// export const extractTextFromPDF = async (filePath) => {
//     try {
//         const dataBuffer = await fs.readFile(filePath);
//         const parser = new PDFParse(new Uint8Array(dataBuffer));
//         const data = await parser.getText();

//         return{
//             text: data.text,
//             numPages: data.numpages,
//             info: data.info,
//         };
//     } catch (error) {
//         console.error('Error extracting text from PDF:', error);
//         throw new Error('Failed to extract text from PDF');
//         };
//     }
        
