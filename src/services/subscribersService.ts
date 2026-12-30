import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type SubscriberStatus = 'pending' | 'verified' | 'unsubscribed';
export type SupportTicketStatus = 'new' | 'in_progress' | 'waiting_for_response' | 'resolved';

export interface EmailSubscriberDoc {
  id: string;
  email: string;
  status: SubscriberStatus;
  consentSource: string;
  lang: 'ar' | 'en';
  verifiedAtMs: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SupportTicketReply {
  id: string;
  author: 'owner' | 'user';
  body: string;
  createdAtMs: number;
}

export interface SupportTicketDoc {
  id: string;
  ticketCode: string;
  name: string;
  email: string;
  emailVerified: boolean;
  topic: 'general' | 'support' | 'bug' | 'privacy' | 'partnership';
  subject: string;
  message: string;
  status: SupportTicketStatus;
  replies: SupportTicketReply[];
  lang: 'ar' | 'en';
  createdAtMs: number;
  updatedAtMs: number;
}

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return 0;
}

export async function fetchOwnerSubscribers(maxRows = 150): Promise<EmailSubscriberDoc[]> {
  const path = 'email_subscribers';
  try {
    const q = query(
      collection(db, 'email_subscribers'),
      orderBy('createdAt', 'desc'),
      limit(Math.min(maxRows, 250))
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        email: String(d.email || ''),
        status:
          d.status === 'verified' || d.status === 'unsubscribed' ? d.status : 'pending',
        consentSource: String(d.consentSource || 'website'),
        lang: d.lang === 'en' ? 'en' : 'ar',
        verifiedAtMs: toMillis(d.verifiedAt),
        createdAtMs: toMillis(d.createdAt),
        updatedAtMs: toMillis(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSubscriberStatus(
  subscriberId: string,
  status: SubscriberStatus
): Promise<void> {
  const path = `email_subscribers/${subscriberId}`;
  try {
    await updateDoc(doc(db, 'email_subscribers', subscriberId), {
      status,
      ...(status === 'verified' ? { verifiedAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubscriberRecord(subscriberId: string): Promise<void> {
  const path = `email_subscribers/${subscriberId}`;
  try {
    await deleteDoc(doc(db, 'email_subscribers', subscriberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveVerifiedSubscriber(input: {
  email: string;
  lang: 'ar' | 'en';
  source?: string;
  verified: boolean;
}): Promise<string> {
  const cleanEmail = input.email.trim().toLowerCase();
  const safeId = `sub_${cleanEmail.replace(/[^a-z0-9]/g, '_').slice(0, 64)}`;
  const path = `email_subscribers/${safeId}`;
  try {
    await setDoc(doc(db, 'email_subscribers', safeId), {
      id: safeId,
      email: cleanEmail,
      status: input.verified ? 'verified' : 'pending',
      consentSource: input.source || 'footer_form',
      lang: input.lang,
      ...(input.verified ? { verifiedAt: serverTimestamp() } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === 'permission-denied') {
      throw new Error(
        input.lang === 'ar'
          ? 'هذا البريد الإلكتروني مشترك بالفعل.'
          : 'This email address is already subscribed.'
      );
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOwnerSupportTickets(maxRows = 150): Promise<SupportTicketDoc[]> {
  const path = 'support_tickets';
  try {
    const q = query(
      collection(db, 'support_tickets'),
      orderBy('createdAt', 'desc'),
      limit(Math.min(maxRows, 250))
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        ticketCode: String(d.ticketCode || docSnap.id),
        name: String(d.name || ''),
        email: String(d.email || ''),
        emailVerified: Boolean(d.emailVerified),
        topic: (d.topic as SupportTicketDoc['topic']) || 'general',
        subject: String(d.subject || ''),
        message: String(d.message || ''),
        status:
          d.status === 'in_progress' ||
          d.status === 'waiting_for_response' ||
          d.status === 'resolved'
            ? d.status
            : 'new',
        replies: Array.isArray(d.replies) ? d.replies : [],
        lang: d.lang === 'en' ? 'en' : 'ar',
        createdAtMs: toMillis(d.createdAt),
        updatedAtMs: toMillis(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createVerifiedSupportTicket(input: {
  ticketCode: string;
  name: string;
  email: string;
  topic: SupportTicketDoc['topic'];
  subject: string;
  message: string;
  lang: 'ar' | 'en';
}): Promise<string> {
  const cleanId = input.ticketCode.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  const path = `support_tickets/${cleanId}`;
  try {
    await setDoc(doc(db, 'support_tickets', cleanId), {
      id: cleanId,
      ticketCode: input.ticketCode,
      name: input.name.trim().slice(0, 80),
      email: input.email.trim().toLowerCase().slice(0, 160),
      emailVerified: true,
      topic: input.topic,
      subject: input.subject.trim().slice(0, 140),
      message: input.message.trim().slice(0, 2000),
      status: 'new',
      replies: [],
      lang: input.lang,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cleanId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: SupportTicketStatus,
  replies?: SupportTicketReply[]
): Promise<void> {
  const path = `support_tickets/${ticketId}`;
  try {
    await updateDoc(doc(db, 'support_tickets', ticketId), {
      status,
      ...(replies ? { replies: replies.slice(0, 30) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSupportTicket(ticketId: string): Promise<void> {
  const path = `support_tickets/${ticketId}`;
  try {
    await deleteDoc(doc(db, 'support_tickets', ticketId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
