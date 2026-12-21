const prisma = require('../config/db');
const { mongoose } = require('../config/mongo');
const Announcement = require('../models/mongo/Announcement.model');
const Notification = require('../models/mongo/Notification.model');
const { sendSMS } = require('../services/communication.service');
const { exportToExcel } = require('../services/excel.service');
const { getCache, setCache, invalidatePrefix } = require('../utils/cache');

// ===================== ADMISSION INQUIRY LEADS =====================

const getInquiries = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const parsedLimit = limit ? Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200) : undefined;
    const parsedPage = page ? Math.max(parseInt(page, 10) || 1, 1) : 1;
    const skip = parsedLimit ? (parsedPage - 1) * parsedLimit : undefined;

    const where = { deletedAt: null };
    const [inquiries, totalCount] = await Promise.all([
      prisma.admissionInquiry.findMany({
        where,
        select: {
          id: true,
          inquiryNo: true,
          studentName: true,
          parentName: true,
          phone: true,
          email: true,
          targetStandardId: true,
          status: true,
          nextFollowUp: true,
          notes: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        ...(parsedLimit ? { take: parsedLimit, skip } : {}),
      }),
      parsedLimit ? prisma.admissionInquiry.count({ where }) : Promise.resolve(null),
    ]);

    res.status(200).json({
      success: true,
      data: inquiries,
      ...(parsedLimit ? {
        pagination: {
          page: parsedPage,
          limit: parsedLimit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / parsedLimit),
        },
      } : {}),
    });
  } catch (err) {
    next(err);
  }
};

const createInquiry = async (req, res, next) => {
  try {
    const {
      studentName,
      parentName,
      phone,
      email,
      targetStandardId,
      notes,
      website, // Honeypot field for spam protection
    } = req.body || {};

    // Honeypot check: bots often fill hidden fields like "website"
    if (website && String(website).trim().length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Spam Detected',
        message: 'Submission rejected by spam protection.',
      });
    }

    const cleanStudentName = String(studentName || parentName || '').trim();
    const cleanParentName = String(parentName || studentName || '').trim();
    const cleanPhone = String(phone || '').replace(/\s+/g, '').trim();
    const cleanEmail = email ? String(email).trim() : null;
    const cleanNotes = notes ? String(notes).trim().slice(0, 2000) : null;

    if (cleanStudentName.length < 2 || cleanStudentName.length > 120) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Please provide a valid full name (at least 2 characters).',
      });
    }

    // Allow 10-15 digits with optional leading +
    if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Please provide a valid 10 to 15 digit contact phone number.',
      });
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Please provide a valid email address.',
      });
    }

    // Deduplicate: if the same phone + studentName was submitted within the last 15 minutes,
    // return 200 OK without creating a duplicate or triggering another SMS/notification.
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const duplicateInquiry = await prisma.admissionInquiry.findFirst({
      where: {
        deletedAt: null,
        phone: cleanPhone,
        studentName: { equals: cleanStudentName, mode: 'insensitive' },
        createdAt: { gte: fifteenMinutesAgo },
      },
      orderBy: { createdAt: 'desc' },
      select: { id: true, inquiryNo: true, status: true },
    });

    if (duplicateInquiry) {
      return res.status(200).json({
        success: true,
        duplicate: true,
        inquiryNo: duplicateInquiry.inquiryNo,
        message: 'Admission inquiry already received.',
        data: {
          id: duplicateInquiry.id,
          inquiryNo: duplicateInquiry.inquiryNo,
          status: duplicateInquiry.status,
        },
      });
    }

    let count = await prisma.admissionInquiry.count();
    let nextCount = count + 1;
    let inquiryNo = `SDJM-INQ-${new Date().getFullYear()}-${nextCount.toString().padStart(3, '0')}`;
    let existingInq = await prisma.admissionInquiry.findUnique({ where: { inquiryNo } });
    while (existingInq) {
      nextCount++;
      inquiryNo = `SDJM-INQ-${new Date().getFullYear()}-${nextCount.toString().padStart(3, '0')}`;
      existingInq = await prisma.admissionInquiry.findUnique({ where: { inquiryNo } });
    }

    const inquiry = await prisma.admissionInquiry.create({
      data: {
        inquiryNo,
        studentName: cleanStudentName,
        parentName: cleanParentName,
        phone: cleanPhone,
        email: cleanEmail,
        targetStandardId: targetStandardId || null,
        notes: cleanNotes,
        status: 'NEW',
      },
    });

    if (cleanPhone) {
      try {
        await sendSMS(
          cleanPhone,
          `DJMHS High School Admissions: Thank you for inquiring at our institution. Our admissions officer will connect with you soon. Reference No: ${inquiryNo}`
        );
      } catch (smsErr) {
        console.warn('[CRM Inquiry] Non-blocking SMS notice:', smsErr.message);
      }
    }

    // Create an in-app MongoDB Notification for all active ADMIN users
    if (mongoose.connection.readyState === 1) {
      try {
        const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' }, select: { id: true } });
        if (adminRole) {
          const admins = await prisma.user.findMany({
            where: { roleId: adminRole.id, deletedAt: null, isActive: true },
            select: { id: true },
          });
          if (admins.length > 0) {
            await Notification.insertMany(
              admins.map((a) => ({
                recipientId: a.id,
                title: `New Admission Inquiry (${inquiryNo})`,
                message: `${cleanStudentName} (${cleanPhone}) submitted an admission inquiry.${cleanNotes ? ` Note: ${cleanNotes.slice(0, 120)}` : ''}`,
                channel: 'IN_APP',
                isRead: false,
                sentAt: new Date(),
              }))
            );
          }
        }
      } catch (notifErr) {
        console.warn('[CRM Inquiry] Non-blocking notification notice:', notifErr.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Admission inquiry lead generated successfully.',
      data: {
        id: inquiry.id,
        inquiryNo: inquiry.inquiryNo,
        status: inquiry.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateInquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body || {};

    const statusMap = {
      NEW: 'NEW',
      WAITING: 'CONTACTED',
      CONTACTED: 'CONTACTED',
      VISITED: 'VISITED',
      DECLINED: 'LOST',
      LOST: 'LOST',
    };

    const normalized = String(status || '').trim().toUpperCase();
    const mappedStatus = statusMap[normalized];
    if (!mappedStatus) {
      return res.status(400).json({
        success: false,
        message: 'Invalid inquiry status. Allowed values: NEW, WAITING, DECLINED, CONTACTED, VISITED, LOST.',
      });
    }

    const inquiry = await prisma.admissionInquiry.findUnique({ where: { id } });
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Admission inquiry not found.' });
    }

    const updated = await prisma.admissionInquiry.update({
      where: { id },
      data: {
        status: mappedStatus,
        ...(notes !== undefined ? { notes: String(notes).trim() } : {}),
      },
    });

    res.status(200).json({
      success: true,
      message: `Inquiry status updated to ${normalized}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const convertInquiryToStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { convertedStudentId } = req.body || {};
    const inquiry = await prisma.admissionInquiry.findUnique({ where: { id } });
    if (!inquiry) return res.status(404).json({ success: false, error: 'Not found' });

    const updated = await prisma.admissionInquiry.update({
      where: { id },
      data: {
        status: 'CONVERTED',
        ...(convertedStudentId ? { convertedStudentId } : {}),
      },
    });

    res.status(200).json({
      success: true,
      message: `Inquiry converted successfully! Transferred ${inquiry.studentName}'s data to active Student General Register onboarding queue.`,
      data: { inquiry: updated, onboardingReady: true },
    });
  } catch (err) {
    next(err);
  }
};

// ===================== COMPLAINT TICKETS =====================

const getComplaints = async (req, res, next) => {
  try {
    const where = { deletedAt: null };
    if (req.user.role.name === 'PARENT' || req.user.role.name === 'STUDENT') {
      where.reportedById = req.user.id;
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: { assignedToStaff: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ success: true, data: complaints });
  } catch (err) {
    next(err);
  }
};

const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;
    const count = await prisma.complaint.count();
    const ticketNumber = `SDJM-CMP-${1001 + count}`;

    const complaint = await prisma.complaint.create({
      data: {
        ticketNumber,
        title,
        description,
        category: category || 'GENERAL_OTHER',
        priority: priority || 'NORMAL',
        status: 'OPEN',
        reportedById: req.user.id,
      },
    });
    res.status(201).json({ success: true, message: 'Complaint ticket submitted to HOD helpdesk for SLA resolution.', data: complaint });
  } catch (err) {
    next(err);
  }
};

const resolveComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body;
    const updated = await prisma.complaint.update({
      where: { id },
      data: { status: status || 'RESOLVED', resolutionNotes },
    });
    res.status(200).json({ success: true, message: 'Complaint ticket status updated and resolution logged.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ===================== CIRCULAR ANNOUNCEMENTS =====================

const getAnnouncements = async (req, res, next) => {
  try {
    const { targetRole } = req.query;
    const cacheKey = `crm:announcements:${targetRole || 'ALL_ROLES'}`;
    const cached = getCache(cacheKey);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }

    if (mongoose.connection.readyState !== 1) {
      res.setHeader('X-Cache', 'MISS');
      return res.status(200).json({ success: true, data: [] });
    }

    const filter = { deletedAt: null };
    if (targetRole) filter.targetRole = { $in: ['ALL', targetRole] };

    const docs = await Announcement.find(filter)
      .select('titleEn titleGu titleHi contentEn contentGu contentHi targetRole priority publishedAt createdAt')
      .sort({ publishedAt: -1 })
      .limit(50)
      .lean();

    const circulars = docs.map((d) => ({
      ...d,
      id: d._id.toString(),
      _id: undefined,
    }));

    setCache(cacheKey, circulars, 30 * 1000);
    res.setHeader('X-Cache', 'MISS');
    res.status(200).json({ success: true, data: circulars });
  } catch (err) {
    next(err);
  }
};

const broadcastAnnouncement = async (req, res, next) => {
  try {
    const { title, content, targetRole, priority, sendSMSAlert } = req.body;
    const circularDoc = await Announcement.create({
      titleEn: title || 'Untitled Announcement',
      contentEn: content || 'No content provided.',
      targetRole: targetRole || 'ALL',
      priority: priority || 'NORMAL',
      publishedAt: new Date(),
      authorId: req.user.id,
    });

    invalidatePrefix('crm:announcements:');

    if (sendSMSAlert) {
      await sendSMS('ALL_REGISTERED_CONTACTS', `DJMHS High School Notice: ${title}. Please visit your institution web portal for full circular details.`);
    }

    res.status(201).json({
      success: true,
      message: `Circular "${title}" broadcasted successfully across institutional portals.`,
      data: circularDoc.toJSON(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Export CRM Admission Inquiry Leads to Excel
 */
const exportInquiriesToExcel = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const where = { deletedAt: null };

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search && search.trim() !== '') {
      where.OR = [
        { studentName: { contains: search, mode: 'insensitive' } },
        { parentName: { contains: search, mode: 'insensitive' } },
        { inquiryNo: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const inquiries = await prisma.admissionInquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const columns = [
      { header: 'Inquiry Reference No', key: 'inquiryNo' },
      { header: 'Prospective Student', key: 'studentName' },
      { header: 'Guardian / Parent', key: 'parentName' },
      { header: 'Contact Number', key: 'phone' },
      { header: 'Email Address', key: 'email' },
      { header: 'Inquiry Status', key: 'status' },
      { header: 'Submission Date', key: 'createdAt' },
      { header: 'Internal Notes', key: 'notes' },
    ];

    const rows = inquiries.map((inq) => ({
      inquiryNo: inq.inquiryNo || 'N/A',
      studentName: inq.studentName || 'N/A',
      parentName: inq.parentName || 'N/A',
      phone: inq.phone || 'N/A',
      email: inq.email || 'N/A',
      status: inq.status || 'NEW',
      createdAt: inq.createdAt ? new Date(inq.createdAt).toISOString().split('T')[0] : 'N/A',
      notes: inq.notes || 'None',
    }));

    const buffer = await exportToExcel('Admission Inquiry Leads', columns, rows);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="DJMHS_Admission_Leads_${Date.now()}.xlsx"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getInquiries,
  createInquiry,
  updateInquiryStatus,
  convertInquiryToStudent,
  getComplaints,
  createComplaint,
  resolveComplaint,
  getAnnouncements,
  broadcastAnnouncement,
  exportInquiriesToExcel,
};
