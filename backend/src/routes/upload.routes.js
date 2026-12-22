const express = require('express');
const router = express.Router();
const prisma = require('../config/db');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');
const { upload } = require('../middleware/upload.middleware');
const { uploadMediaAsset, deleteMediaAsset } = require('../services/cloudinary.service');

router.use(authenticate);

/**
 * Standalone photo upload endpoint for Student and Staff photo management
 */
router.post('/photo', upload.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No File Provided',
        message: 'Please select an image file to upload.',
      });
    }

    const folder = req.query.folder || 'djmhs_erp';
    const asset = await uploadMediaAsset(req.file.path, folder);

    if (req.body?.ownerType && req.body?.ownerId && asset?.photoUrl) {
      await prisma.document.create({
        data: {
          ownerType: String(req.body.ownerType).toUpperCase(),
          ownerId: String(req.body.ownerId),
          docType: 'GENERAL_ATTACHMENT',
          title: req.body.title || req.file.originalname || 'Uploaded Photo',
          fileUrl: asset.photoUrl,
          fileSize: req.file.size || 0,
          mimeType: req.file.mimetype || 'image/jpeg',
          uploadedById: req.user?.id || 'system',
        },
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      message: 'Photo uploaded successfully.',
      data: asset,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Upload & index an institutional Document (Birth Certificate, Aadhar, TC, Marksheet, etc.)
 */
router.post('/document', authorizeRoles('ADMIN', 'TEACHER'), upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach a document file.' });
    }
    const { ownerType, ownerId, docType = 'GENERAL_ATTACHMENT', title } = req.body || {};
    if (!ownerType || !ownerId) {
      return res.status(400).json({ success: false, message: 'ownerType and ownerId are required.' });
    }

    const folder = `djmhs_docs_${String(ownerType).toLowerCase()}`;
    const asset = await uploadMediaAsset(req.file.path, folder);

    const doc = await prisma.document.create({
      data: {
        ownerType: String(ownerType).toUpperCase(),
        ownerId: String(ownerId),
        docType,
        title: title ? String(title).trim() : req.file.originalname || 'Document',
        fileUrl: asset?.photoUrl || '',
        fileSize: req.file.size || 0,
        mimeType: req.file.mimetype || 'application/octet-stream',
        uploadedById: req.user?.id || 'system',
      },
    });

    res.status(201).json({ success: true, message: 'Document uploaded and archived.', data: doc });
  } catch (err) {
    next(err);
  }
});

/**
 * List documents for a Student, Staff, Complaint, or Inquiry
 */
router.get('/documents/:ownerType/:ownerId', authorizeRoles('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), async (req, res, next) => {
  try {
    const { ownerType, ownerId } = req.params;
    const docs = await prisma.document.findMany({
      where: {
        ownerType: String(ownerType).toUpperCase(),
        ownerId,
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ success: true, data: docs });
  } catch (err) {
    next(err);
  }
});

/**
 * Soft-delete a Document record
 */
router.delete('/documents/:id', authorizeRoles('ADMIN'), async (req, res, next) => {
  try {
    await prisma.document.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date() },
    });
    res.status(200).json({ success: true, message: 'Document removed.' });
  } catch (err) {
    next(err);
  }
});

/**
 * Delete photo asset endpoint
 */
router.delete('/photo', async (req, res, next) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({
        success: false,
        error: 'Missing Public ID',
        message: 'Public ID is required to remove photo asset.',
      });
    }

    const result = await deleteMediaAsset(publicId);
    res.status(200).json({
      success: true,
      message: result ? 'Photo asset deleted.' : 'Local asset cleared.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
