import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { getCloudinary } from '../config/cloudinary.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/', requireAuth, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Image file is required', 400, 'NO_FILE'));
    }

    const cloudinary = getCloudinary();
    if (!cloudinary) {
      return next(
        new AppError('Image hosting is not configured on the server', 503, 'UPLOAD_UNAVAILABLE')
      );
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `fittrack/${req.userId}`,
          resource_type: 'image',
        },
        (error, uploaded) => {
          if (error) reject(error);
          else resolve(uploaded);
        }
      );
      stream.end(req.file.buffer);
    });

    return res.status(201).json({
      imageUrl: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    return next(new AppError('Image upload failed', 502, 'UPLOAD_FAILED'));
  }
});

export default router;
