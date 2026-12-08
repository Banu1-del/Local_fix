export type UserRole = 'USER' | 'PROVIDER' | 'ADMIN';

export type BookingStatus = 'REQUESTED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'REVIEWED';

export interface IUserSummary {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  role?: UserRole;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  city?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IProvider {
  _id: string;
  userId: string | IUserSummary | any;
  businessName: string;
  bio?: string;
  categoriesServed: string[];
  serviceAreas: string[];
  verified: boolean;
  rating: number;
  reviewCount: number;
  responseTime?: string;
  avatarUrl?: string;
  services?: IService[];
  startingPrice?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface IService {
  _id: string;
  providerId: string | IProvider | any;
  category: string;
  title: string;
  description: string;
  price: number;
  priceUnit?: string;
  duration?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBookingStatusHistory {
  status: BookingStatus;
  timestamp: string;
  note?: string;
}

export interface IReview {
  _id: string;
  bookingId: string | any;
  providerId: string | any;
  userId: string | any;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
}

export interface IBooking {
  _id: string;
  userId: string | IUserSummary | any;
  providerId: string | IProvider | any;
  serviceId: string | IService | any;
  status: BookingStatus;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  city: string;
  notes?: string;
  totalAmount?: number;
  statusHistory?: IBookingStatusHistory[];
  review?: IReview | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface INotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  type?: 'BOOKING_REQUEST' | 'BOOKING_ACCEPTED' | 'BOOKING_REJECTED' | 'BOOKING_COMPLETED' | 'NEW_REVIEW';
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  providerId?: string;
}
