
export const getPhotoUrl = (filename) => {
    if (!filename) return null;
    return `${process.env.MEDIA_URL}${filename}`;
};