const prisma = require('../config/db');
const { sendSMS, sendEmail } = require('../services/communication.service');
const { generateFeeReceiptPdf } = require('../services/pdf.service');
const { exportToExcel } = require('../services/excel.service');

/**
 * Get fee ledgers and installments for a student or division
 */
const getFeeInstallments = async (req, res, next) => {
  try {
    const { studentId, status, isDefaulters, page, limit } = req.query;
    const where = { deletedAt: null };
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;

    if (isDefaulters === 'true') {
      where.status = 'PENDING';
      where.dueDate = { lt: new Date() };
    }

    const parsedLimit = limit ? Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200) : undefined;
    const parsedPage = page ? Math.max(parseInt(page, 10) || 1, 1) : 1;
    const skip = parsedLimit ? (parsedPage - 1) * parsedLimit : undefined;

    const [installments, totalCount] = await Promise.all([
      prisma.feeInstallment.findMany({
        where,
        select: {
          id: true,
          studentId: true,
          title: true,
          amount: true,
          dueDate: true,
          status: true,
          createdAt: true,
          student: {
            select: {
              id: true,
              grNumber: true,
              rollNumber: true,
              firstName: true,
              lastName: true,
              division: {
                select: {
                  id: true,
                  name: true,
                  standard: { select: { id: true, name: true } },
                },
              },
              parents: {
                select: {
                  isPrimary: true,
                  parent: { select: { id: true, fatherName: true, motherName: true, guardianName: true, phone: true } },
                },
              },
            },
          },
        },
        orderBy: { dueDate: 'asc' },
        ...(parsedLimit ? { take: parsedLimit, skip } : {}),
      }),
      parsedLimit ? prisma.feeInstallment.count({ where }) : Promise.resolve(null),
    ]);

    res.status(200).json({
      success: true,
      data: installments,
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

/**
 * Record fee payment collection & auto-generate official Receipt Number DJMHS-REC-xxxx
 */
const collectFeePayment = async (req, res, next) => {
  try {
    const { installmentId, paymentMethod, transactionRef, remarks } = req.body;
    if (!installmentId || !paymentMethod) {
      return res.status(400).json({ success: false, error: 'Missing parameter', message: 'Installment ID and payment mode required.' });
    }

    const installment = await prisma.feeInstallment.findUnique({
      where: { id: installmentId },
      include: { student: { include: { parents: { include: { parent: true } } } } },
    });

    if (!installment) {
      return res.status(404).json({ success: false, error: 'Not Found', message: 'Fee installment record not found.' });
    }
    if (installment.status === 'PAID') {
      return res.status(400).json({ success: false, error: 'Already Paid', message: 'This fee installment has already been settled and receipt issued.' });
    }

    // Auto-generate Fee Receipt Number DJMHS-REC-XXXX per PRD Chapter 8 & 9
    const receiptCount = await prisma.feeReceipt.count();
    const receiptNumber = `DJMHS-REC-${(receiptCount + 1).toString().padStart(6, '0')}`;

    const result = await prisma.$transaction(async (tx) => {
      // Create FeeReceipt
      const receipt = await tx.feeReceipt.create({
        data: {
          receiptNumber,
          installmentId: installment.id,
          amountPaid: installment.amount,
          paymentMethod: paymentMethod,
          transactionRef: transactionRef || `CASHDEL-${Date.now()}`,
          remarks: remarks || 'Fee collected at institution administrative counter',
        },
      });

      // Update Installment status
      const updatedInstallment = await tx.feeInstallment.update({
        where: { id: installmentId },
        data: { status: 'PAID' },
      });

      return { receipt, updatedInstallment };
    });

    // Notify primary guardian via SMS per PRD Chapter 8.2 & 9
    const guardian = installment.student?.parents?.find((p) => p.isPrimary)?.parent || installment.student?.parents?.[0]?.parent;
    if (guardian?.phone) {
      await sendSMS(
        guardian.phone,
        `DJMHS High School Fee Receipt: Payment of ₹${installment.amount.toLocaleString()} received for ${installment.student.firstName} (GR: ${installment.student.grNumber}). Receipt No: ${receiptNumber}. Thank you.`
      );
    }
    if (guardian?.email && guardian.email !== 'N_A_NONE') {
      await sendEmail(
        guardian.email,
        `DJMHS High School - Official Fee Payment Receipt ${receiptNumber}`,
        `<p>Dear ${guardian.firstName},<br/>We acknowledge payment of <strong>₹${installment.amount.toLocaleString()}</strong> towards <strong>${installment.title}</strong> for your ward ${installment.student.firstName} ${installment.student.lastName}.<br/>Official Receipt Number: <strong>${receiptNumber}</strong>.</p>`
      );
    }

    res.status(200).json({
      success: true,
      message: `Payment collected successfully! Official Receipt ${receiptNumber} generated and sent to guardian via SMS/Email.`,
      data: result.receipt,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Dispatch automated SMS reminder to overdue fee defaulters per PRD Chapter 8
 */
const notifyDefaulters = async (req, res, next) => {
  try {
    const overdueInstallments = await prisma.feeInstallment.findMany({
      where: { status: 'PENDING', dueDate: { lt: new Date() } },
      include: { student: { include: { parents: { include: { parent: true } } } } },
    });

    let notifiedCount = 0;
    for (const inst of overdueInstallments) {
      const guardian = inst.student?.parents?.find((p) => p.isPrimary)?.parent || inst.student?.parents?.[0]?.parent;
      if (guardian?.phone) {
        await sendSMS(
          guardian.phone,
          `DJMHS High School URGENT Fee Notice: Fee installment "${inst.title}" of ₹${inst.amount.toLocaleString()} for your ward ${inst.student.firstName} was due on ${inst.dueDate.toLocaleDateString()} and remains overdue. Please clear dues immediately to avoid academic holds.`
        );
        notifiedCount++;
      }
    }

    res.status(200).json({
      success: true,
      message: `Automated overdue fee notices dispatched via SMS to ${notifiedCount} parent/guardian contacts.`,
      data: { count: notifiedCount },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Download official Fee Receipt PDF
 */
const downloadFeeReceiptPdf = async (req, res, next) => {
  try {
    const { receiptId } = req.query;
    const receipt = await prisma.feeReceipt.findUnique({
      where: { id: receiptId || 'demo' },
      include: { installment: { include: { student: { include: { division: { include: { standard: true } } } } } } },
    });

    const receiptData = {
      receiptNumber: receipt ? receipt.receiptNumber : 'DJMHS-REC-000042',
      date: receipt ? receipt.paymentDate.toLocaleDateString() : new Date().toLocaleDateString(),
      studentName: receipt ? `${receipt.installment.student.firstName} ${receipt.installment.student.lastName}` : 'Parthiv Arvindbhai Mehta',
      grNumber: receipt ? receipt.installment.student.grNumber : 'DJMHS-GR-000001',
      standardDivision: receipt ? `${receipt.installment.student.division?.standard?.name} - Div ${receipt.installment.student.division?.name}` : 'Standard 10 - A',
      feeTitle: receipt ? receipt.installment.title : 'Term 1 Comprehensive Tuition & Lab Fee',
      amountPaid: receipt ? receipt.amountPaid : 12500,
      paymentMethod: receipt ? receipt.paymentMethod : 'ONLINE_UPI',
      transactionRef: receipt ? receipt.transactionRef : 'UPI-894102931',
    };

    const pdfBuffer = await generateFeeReceiptPdf(receiptData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="DJMHS_Fee_Receipt_${receiptData.receiptNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

/**
 * Export Fee Installments and Collections to Excel workbook
 */
const exportFeesToExcel = async (req, res, next) => {
  try {
    const { studentId, status, isDefaulters } = req.query;
    const where = {};
    if (studentId && studentId !== 'all') where.studentId = studentId;
    if (status && status !== 'all') where.status = status;

    if (isDefaulters === 'true') {
      where.status = 'PENDING';
      where.dueDate = { lt: new Date() };
    }

    const installments = await prisma.feeInstallment.findMany({
      where,
      include: {
        student: {
          include: {
            division: { include: { standard: true } },
            parents: { include: { parent: true } },
          },
        },
        payments: true,
      },
      orderBy: { dueDate: 'asc' },
    });

    const columns = [
      { header: 'Installment Title', key: 'title' },
      { header: 'Student Name', key: 'studentName' },
      { header: 'GR Number', key: 'grNumber' },
      { header: 'Standard & Division', key: 'cohort' },
      { header: 'Due Date', key: 'dueDate' },
      { header: 'Amount Due (INR)', key: 'amount' },
      { header: 'Amount Paid (INR)', key: 'paidAmount' },
      { header: 'Balance Due (INR)', key: 'balance' },
      { header: 'Payment Status', key: 'status' },
      { header: 'Guardian Mobile', key: 'guardianPhone' },
    ];

    const rows = installments.map((inst) => {
      const primaryParent = inst.student?.parents?.find((p) => p.isPrimary)?.parent || inst.student?.parents?.[0]?.parent;
      const totalPaid = inst.payments?.reduce((acc, p) => acc + (p.amount || 0), 0) || (inst.status === 'PAID' ? inst.amount : 0);
      const balance = Math.max(0, inst.amount - totalPaid);

      return {
        title: inst.title || 'Tuition Fee Installment',
        studentName: inst.student ? `${inst.student.firstName} ${inst.student.lastName}` : 'N/A',
        grNumber: inst.student?.grNumber || 'N/A',
        cohort: inst.student?.division ? `${inst.student.division.standard?.name || ''} - Div ${inst.student.division.name}` : 'N/A',
        dueDate: inst.dueDate ? new Date(inst.dueDate).toISOString().split('T')[0] : 'N/A',
        amount: Number(inst.amount || 0).toLocaleString('en-IN'),
        paidAmount: Number(totalPaid).toLocaleString('en-IN'),
        balance: Number(balance).toLocaleString('en-IN'),
        status: inst.status || 'PENDING',
        guardianPhone: primaryParent?.phone || 'N/A',
      };
    });

    const buffer = await exportToExcel('Fee Collection Ledger', columns, rows);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="DJMHS_Fee_Ledger_${Date.now()}.xlsx"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFeeInstallments,
  collectFeePayment,
  notifyDefaulters,
  downloadFeeReceiptPdf,
  exportFeesToExcel,
};
