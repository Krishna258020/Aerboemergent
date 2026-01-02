
import { Vendor, VendorStatus, TrekStatus, Customer, Cancellation, Trek, PremiumTier, Dispute, SupportTicket, WithdrawalRequest, Wallet, Coupon, AuditLog, ReviewSummary, Notification, Transaction } from '@/types/types';
import { generateCancellationsForVendor } from './cancellationData';

const generateTreks = (
  count: number,
  baseTbr: string,
  price: number
): Trek[] => {
  const treks: Trek[] = [];
  const now = new Date();
  
  const services = ['Valley of Flowers', 'Hampta Pass Special', 'Beas Kund Weekend', 'Rohtang Ridge Trek', 'Spiti Valley Explorer', 'Kedarkantha Winter', 'Brahmatal Expedition', 'Sandakphu Ridge', 'Chopta Tungnath'];
  const sources = ['Delhi', 'Chandigarh', 'Manali', 'Mumbai', 'Bangalore', 'Kolkata', 'Dehradun'];
  const destinations = ['Inca Trail', 'Everest Base Camp', 'Annapurna Circuit', 'Kilimanjaro via Machame', 'Beas Kund', 'Hampta Pass', 'Valley of Flowers', 'Kedarkantha'];
  const durations = ['5D/4N', '3D/2N', '7D/6N', '4D/3N', '12D/11N'];

  for (let i = 1; i <= count; i++) {
    let status: TrekStatus;
    let departureDate: Date;
    
    const rand = Math.random();
    if (rand < 0.40) {
      status = TrekStatus.Completed;
      departureDate = new Date(now.getTime() - (i * 2 * 24 * 60 * 60 * 1000));
    } else if (rand < 0.50) {
      status = TrekStatus.Ongoing;
      departureDate = new Date(now.getTime() - (12 * 60 * 60 * 1000));
    } else if (rand < 0.80) {
      status = TrekStatus.Upcoming;
      departureDate = new Date(now.getTime() + (i * 3 * 24 * 60 * 60 * 1000));
    } else {
      status = TrekStatus.Cancelled;
      departureDate = new Date(now.getTime() - (i * 1.5 * 24 * 60 * 60 * 1000));
    }

    const arrivalDate = new Date(departureDate.getTime() + (4 * 24 * 60 * 60 * 1000));
    const totalSlots = 15 + (i % 20);
    const bookedSlots = status === TrekStatus.Upcoming ? Math.floor(totalSlots * 0.3) : Math.floor(totalSlots * 0.85);
    const cancelledSlots = status === TrekStatus.Cancelled ? bookedSlots : Math.floor(Math.random() * 2);

    const bookingAmt = bookedSlots * price;
    const platformChg = bookingAmt * 0.1;
    const disputeAmt = (status === TrekStatus.Completed && i % 10 === 0) ? 5000 : 0;

    treks.push({
      tbrId: `${baseTbr}${i.toString().padStart(3, '0')}`,
      serviceName: services[i % services.length],
      sourceCity: sources[i % sources.length],
      destination: destinations[i % destinations.length],
      departure: departureDate.toISOString(),
      arrival: arrivalDate.toISOString(),
      approvedAt: new Date(departureDate.getTime() - (15 * 24 * 60 * 60 * 1000)).toISOString(),
      slots: { booked: bookedSlots, total: totalSlots, cancelled: cancelledSlots },
      duration: durations[i % durations.length],
      status,
      price: price + (i % 5 * 1000),
      revenueGenerated: bookingAmt,
      bookedCustomers: [],
      inclusions: ['Guide', 'Tents', 'Food', 'Sleeping Bags'],
      exclusions: ['Personal gear', 'Insurance'],
      stages: [],
      accommodations: [],
      financialBreakdown: {
          policy: i % 2 === 0 ? 'Standard Policy' : 'Flexible Policy',
          bookingsAmount: bookingAmt,
          bookingCount: bookedSlots,
          cancellationAmount: (status === TrekStatus.Cancelled ? bookingAmt * 0.5 : 0),
          cancelledTravelers: cancelledSlots,
          disputeAmount: disputeAmt,
          paybackAmount: 0,
          platformCharges: platformChg,
          platformChargeDetails: '10% Platform Fee',
          netAmount: bookingAmt - platformChg - disputeAmt - (status === TrekStatus.Cancelled ? bookingAmt * 0.5 : 0)
      }
    });
  }
  return treks;
};

const generateSupportTickets = (vendorId: string): SupportTicket[] => {
    const cats = ['Wallet', 'Inventory', 'Technical', 'Compliance'];
    return Array.from({ length: 8 }).map((_, i) => ({
        id: `ST-${vendorId}-${100 + i}`,
        dateTime: new Date(Date.now() - (i * 2 * 24 * 60 * 60 * 1000)).toISOString(),
        agentId: 'AGT-ADM-01',
        agentName: 'Karan Mehra',
        category: cats[i % cats.length],
        agentReason: `Vendor inquiry #${i + 1} regarding platform operation or settlement query.`,
        status: i < 3 ? 'Resolved' : (i < 6 ? 'In Progress' : 'Pending'),
        lastComment: i < 3 ? 'Issue successfully settled with the finance team.' : 'Under review by the technical lead.'
    }));
};

const generateCoupons = (vendorId: string): Coupon[] => {
    return Array.from({ length: 6 }).map((_, i) => ({
        id: `CPN-${vendorId}-${i}`,
        code: `TREK${vendorId.slice(-3)}${i}0`,
        description: `Seasonal discount coupon for upcoming batches. Max use: ${50 + (i * 10)} users.`,
        creationDate: new Date(Date.now() - (30 * 24 * 60 * 60 * 1000)).toISOString(),
        startDate: new Date(Date.now() - (15 * 24 * 60 * 60 * 1000)).toISOString(),
        expiryDate: new Date(Date.now() + (30 * 24 * 60 * 60 * 1000)).toISOString(),
        usersAttracted: Math.floor(Math.random() * 200),
        status: i % 3 === 0 ? 'Expired' : 'Active',
        type: i % 2 === 0 ? 'Percentage' : 'Fixed Amount',
        discountValue: i % 2 === 0 ? 10 : 500,
        assignedTbrIds: [`TBR-${vendorId}-001`, `TBR-${vendorId}-005`]
    }));
};

const generateReviewSummaries = (treks: Trek[]): ReviewSummary[] => {
    const dests = Array.from(new Set(treks.map(t => t.destination)));
    return dests.map(d => ({
        destination: d,
        uniqueBatches: treks.filter(t => t.destination === d && t.status === TrekStatus.Completed).length,
        averageRating: 3.5 + (Math.random() * 1.5),
        totalReviews: Math.floor(Math.random() * 60) + 10
    }));
};

const generateAuditTrail = (vendorId: string): AuditLog[] => {
    const actions = ['Profile Update', 'Bank Update', 'Status Change', 'Wallet Settlement'];
    return Array.from({ length: 12 }).map((_, i) => ({
        id: `AL-${vendorId}-${i}`,
        timestamp: new Date(Date.now() - (i * 12 * 60 * 60 * 1000)).toISOString(),
        user: i % 2 === 0 ? 'Admin' : 'Vendor',
        performedByName: i % 2 === 0 ? 'System Admin' : 'Vendor Owner',
        performedById: i % 2 === 0 ? 'ADM-001' : vendorId,
        action: actions[i % actions.length],
        reason: 'Regular maintenance or user-initiated update.',
        details: i === 0 ? { field: 'phone', oldValue: '+91 9000000000', newValue: '+91 9999988888' } : 'Automated log entry for tracking purposes.'
    }));
};

const generateDisputes = (vendorId: string, treks: Trek[]): Dispute[] => {
    return Array.from({ length: 8 }).map((_, idx) => {
        const trekIdx = (idx * 3) % treks.length;
        const t = treks[trekIdx];
        const isResolved = idx > 3;
        const baseDate = new Date(t.departure);
        return {
            id: `DIS-${vendorId}-${idx + 100}`,
            supportTicketId: `ST-USR-${5000 + idx}`,
            supportTicketDateTime: new Date(baseDate.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
            bookingId: `BK-${20000 + idx}`,
            bookingDateTime: new Date(baseDate.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            tbrId: t.tbrId,
            serviceName: t.serviceName,
            userId: `USR-${100 + idx}`,
            userName: `Customer ${idx + 1}`,
            agentId: 'AGT-CS-04',
            agentName: 'Nisha G.',
            category: idx % 2 === 0 ? 'Service Quality' : 'Refund Dispute',
            agentReason: idx % 2 === 0 ? 'Poor quality of trekking gear reported.' : 'Customer claims refund for partial trek completion.',
            status: isResolved ? 'Resolved' : (idx === 0 ? 'Escalated' : 'Pending'),
            dateTime: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
            keyword: idx % 2 === 0 ? 'Gear Quality' : 'Partial Refund',
            lastUpdated: new Date().toISOString(),
            lastUpdatedByAgent: 'Nisha G.',
            lastUpdatedByAgentId: 'AGT-CS-04',
            sla: '48',
            resolution: isResolved ? 'Settled with partial voucher.' : undefined,
            resolvedDate: isResolved ? new Date().toISOString() : undefined
        };
    });
};

const generateWithdrawals = (vendorId: string): WithdrawalRequest[] => {
    return Array.from({ length: 15 }).map((_, i) => ({
        id: `WDR-${vendorId}-${100 + i}`,
        date: new Date(Date.now() - (i * 10 * 24 * 60 * 60 * 1000)).toISOString(),
        amount: 25000 + (Math.random() * 50000),
        details: `Batch Settlement for Hub Payout #${1000 + i}`,
        status: i < 8 ? 'Paid' : (i === 8 ? 'Processing' : (i === 9 ? 'Rejected' : 'Pending'))
    }));
};

const generateNotifications = (): Notification[] => {
    const cats: Notification['category'][] = ['Booking', 'Wallet', 'Dispute', 'Cancellations', 'Approval'];
    return Array.from({ length: 30 }).map((_, i) => ({
        id: `NTF-${2000 + i}`,
        timestamp: new Date(Date.now() - (i * 8 * 60 * 60 * 1000)).toISOString(),
        type: i % 3 === 0 ? 'Push' : i % 3 === 1 ? 'SMS' : 'Email',
        category: cats[i % cats.length],
        message: `System Alert: Update on ${cats[i % cats.length]} for vendor portal. Ref ID: #${50000 + i}. Please check the relevant tab for more details.`,
        status: i < 5 ? 'Sent' : 'Delivered'
    }));
};

const names = ['Aarav Sharma', 'Priya Singh', 'Rahul Verma', 'Sanjay Gupta', 'Anjali Iyer', 'Vikram Malhotra', 'Sneha Reddy', 'Amit Joshi', 'Neha Kapoor', 'Rohan Das'];
const locations = ['Manali, India', 'Rishikesh, India', 'Leh, India', 'Gangtok, India', 'Dehradun, India', 'Shimla, India', 'Mussoorie, India'];
const companies = ['Himalayan Adventures', 'Mountain Peak Treks', 'Valley Explorers', 'Summit Quest', 'Zenith Trails', 'High Altitude Tours', 'Wilderness Paths', 'Alpine Legends', 'Glacier Walks', 'EcoTrek India'];

export const vendors: Vendor[] = Array.from({ length: 40 }).map((_, i) => {
    const id = `VEN${(i + 1).toString().padStart(3, '0')}`;
    const treks = generateTreks(40, `TBR-${id}-`, 8000 + (Math.random() * 7000));
    
    const completed = treks.filter(t => t.status === TrekStatus.Completed);
    const ongoing = treks.filter(t => t.status === TrekStatus.Ongoing);
    const netEarnings = completed.reduce((sum, t) => sum + (t.financialBreakdown?.netAmount || 0), 0);
    const withdrawals = generateWithdrawals(id);
    const totalWithdrawn = withdrawals.filter(w => w.status === 'Paid').reduce((s, w) => s + w.amount, 0);
    const locked = ongoing.reduce((sum, t) => sum + (t.financialBreakdown?.netAmount || 0), 0);

    return {
        id,
        companyName: `${companies[i % companies.length]} ${i > 9 ? i : ''}`,
        companyAddress: `${100 + i}, Main St, ${locations[i % locations.length]}`,
        ownerName: names[i % names.length],
        ownerAddress: `House ${i + 5}, Sector ${i % 10}, India`,
        location: locations[i % locations.length],
        yoe: 3 + Math.floor(Math.random() * 15),
        premiumTier: i === 0 ? PremiumTier.Platinum : (i % 5 === 0 ? PremiumTier.Gold : PremiumTier.None),
        credibilityScore: 0, 
        contact: { email: `vendor${i+1}@example.com`, phone: `+91 98765 ${10000 + i}` },
        status: i % 10 === 0 ? VendorStatus.Suspended : VendorStatus.Active,
        lastLogoutAddress: `192.168.1.${100 + i}`,
        businessType: 'Adventure Tourism',
        businessEntity: i % 2 === 0 ? 'Private Limited Firm' : 'LLP Partnership',
        panNumber: `ABCDE${1000 + i}F`,
        documents: { idProof: 'id.pdf', panCard: 'pan.pdf', cancelledCheque: 'cheque.pdf', businessEntityDoc: 'reg.pdf' },
        bankDetails: { accountHolder: `${names[i % names.length]}`, bankName: 'National Bank', ifsc: 'NATL0001234', accountNumber: `XXXX XXXX ${1000 + i}` },
        rating: { average: 3.5 + (Math.random() * 1.5), cancellations: Math.floor(Math.random() * 8), disputes: Math.floor(Math.random() * 5) },
        trekRoutes: { destinationCount: 5, mostRouted: 'Beas Kund', totalTreks: treks.length, mostRated: 'Beas Kund', avgRating: 4.5, customersAttracted: treks.reduce((s,t) => s + t.slots.booked, 0), routes: [] },
        trekManagement: treks,
        cancellations: generateCancellationsForVendor(treks),
        disputes: generateDisputes(id, treks),
        supportTickets: generateSupportTickets(id),
        wallet: { 
            id: `W-${id}`, 
            status: 'Active', 
            totalEarnings: netEarnings, 
            totalWithdrawn: totalWithdrawn, 
            avgRevenuePerTrek: netEarnings / (completed.length || 1), 
            availableBalance: Math.max(0, netEarnings - totalWithdrawn - locked), 
            lockedBalance: locked, 
            pendingRefundBalance: treks.filter(t => t.status === TrekStatus.Cancelled).length * 1500, 
            withdrawals, 
            transactions: [] 
        },
        coupons: generateCoupons(id),
        notifications: generateNotifications(),
        auditTrail: generateAuditTrail(id),
        reviewSummaries: generateReviewSummaries(treks)
    };
});
