export type AttendeeCategory = 'General' | 'VIP' | 'Speaker' | 'Volunteer';

export type RegistrationSource = 'pre-registered' | 'walk-in';

export type Attendee = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qrCode: string;
  category: AttendeeCategory;
  source: RegistrationSource;
  checkedIn: boolean;
  checkedInAt: string | null;
  registeredAt: string;
};

export type CheckInStatus = 'checked_in' | 'already_checked_in' | 'not_found';

export type CheckInResult = {
  status: CheckInStatus;
  scannedCode: string;
  message: string;
  attendee?: Attendee;
};

export type HourlyCount = {
  hour: string;
  count: number;
};

export type CategoryBreakdown = {
  category: AttendeeCategory;
  registered: number;
  checkedIn: number;
};

export type AttendanceStats = {
  totalRegistered: number;
  totalCheckedIn: number;
  pendingCount: number;
  preRegisteredCount: number;
  walkInCount: number;
  checkInRate: number;
  hourlyBreakdown: HourlyCount[];
  categoryBreakdown: CategoryBreakdown[];
  recentCheckIns: Attendee[];
};

export type WalkInPayload = {
  fullName: string;
  email: string;
  phone: string;
  category: AttendeeCategory;
  checkInNow: boolean;
  qrCode?: string;
};

export type StaffRole = 'owner' | 'organizer' | 'checkin_staff' | 'viewer';

export type StaffMember = {
  id: string;
  email: string;
  displayName: string;
  role: StaffRole;
  status: 'invited' | 'active' | 'disabled';
};

export type StaffSession = {
  token: string;
  email: string;
  name: string;
  role?: StaffRole;
  eventName?: string;
};
