import Notification from './models/Notification';
import { dbConnect } from './db';

interface CreateNotificationParams {
  userId: string;
  title: string;
  message: string;
  link?: string;
  type?: 'BOOKING_REQUEST' | 'BOOKING_ACCEPTED' | 'BOOKING_REJECTED' | 'BOOKING_COMPLETED' | 'NEW_REVIEW';
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    await dbConnect();
    const notification = await Notification.create({
      userId: params.userId,
      title: params.title,
      message: params.message,
      link: params.link,
      type: params.type || 'SYSTEM',
    });
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
}
