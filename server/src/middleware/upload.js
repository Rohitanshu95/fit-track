import multer from 'multer';

export const uploadMealPhoto = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB
  },
});
