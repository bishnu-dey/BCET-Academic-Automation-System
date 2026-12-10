import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const noticeSchema = z.object({
  title: z.string().min(5, 'Title is required'),
  category: z.enum(['ACADEMIC', 'EXAM', 'GENERAL', 'EVENT']).default('GENERAL'),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH']).default('NORMAL'),
  content: z.string().min(10, 'Content is required'),
  isPublished: z.boolean().default(true),
  attachmentUrl: z.string().optional(),
});

export async function getNotices(req: Request, res: Response, next: NextFunction) {
  try {
    const { category, priority, publishedOnly = 'true' } = req.query;

    const where: any = {};
    if (category) where.category = String(category);
    if (priority) where.priority = String(priority);
    if (publishedOnly === 'true') where.isPublished = true;

    const notices = await prisma.notice.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { publishDate: 'desc' },
      ],
      take: 50,
    });

    return res.json({ success: true, count: notices.length, data: notices });
  } catch (err) {
    next(err);
  }
}

export async function createNotice(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = noticeSchema.parse(req.body);

    const notice = await prisma.notice.create({
      data: {
        title: data.title.trim(),
        category: data.category,
        priority: data.priority,
        content: data.content.trim(),
        isPublished: data.isPublished,
        attachmentUrl: data.attachmentUrl,
        createdById: req.user!.userId,
      },
    });

    // Notify all active users if priority is HIGH
    if (data.priority === 'HIGH') {
      const allUsers = await prisma.user.findMany({
        where: { status: 'ACTIVE' },
        select: { id: true },
      });

      const notifs = allUsers.map((u) => ({
        userId: u.id,
        title: `High Priority Notice: ${notice.title}`,
        message: notice.content.substring(0, 120) + '...',
        type: 'WARNING',
        link: '/notices',
      }));

      await prisma.notification.createMany({ data: notifs });
    }

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'NOTICE',
      entityId: notice.id,
      details: `Created notice: ${notice.title} (${notice.category})`,
    });

    return res.status(201).json({ success: true, data: notice });
  } catch (err) {
    next(err);
  }
}

export async function updateNotice(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = noticeSchema.partial().parse(req.body);

    const notice = await prisma.notice.update({
      where: { id },
      data: {
        title: data.title?.trim(),
        category: data.category,
        priority: data.priority,
        content: data.content?.trim(),
        isPublished: data.isPublished,
        attachmentUrl: data.attachmentUrl,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'UPDATE',
      entity: 'NOTICE',
      entityId: id,
      details: `Updated notice: ${notice.title}`,
    });

    return res.json({ success: true, data: notice });
  } catch (err) {
    next(err);
  }
}
