import fs from "fs";
import path from "path";
import generateRandomString from "./random.js";

/**
 * Save Base64 file to ./static/uploads/{year}/randomName.ext
 * @param {string} fileData - Base64 encoded string with MIME type (e.g. data:image/png;base64,...)
 * @returns {string} relative path of saved file (year/randomName.ext)
 */
function saveBase64File(fileData) {
    // Extract MIME type → extension
    const match = fileData.match(/^data:(.+);base64,/);
    if (!match) {
        throw new Error("Invalid base64 string");
    }

    const mimeType = match[1]; // e.g. "image/png"
    const ext = "." + mimeType.split("/")[1]; // "png"

    // Get year
    const year = new Date().getFullYear();

    // Generate random name
    const randomName = generateRandomString(32) + ext;

    // Build directory
    const dirPath = path.join("static", "uploads", String(year));
    fs.mkdirSync(dirPath, { recursive: true });

    // Clean base64 prefix
    const base64Data = fileData.replace(/^data:.+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    // Save file
    const savePath = path.join(dirPath, randomName);
    fs.writeFileSync(savePath, buffer);

    // Return relative path
    return `${year}/${randomName}`;
}

export default saveBase64File;
