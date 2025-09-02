import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, HandCoins, Loader2, PackageCheck, Phone, User as UserIcon, XCircle } from 'lucide-react';
import { DeliveryAssignmentStorageItem, DeliveryPartner, DeliveryRequest } from '../../types';

interface DeliveryPartnerPageProps {
  user?: { id: string; name: string } | null;
}

const STORAGE_KEYS = {
  requests: 'deliveryRequests',
  assignments: 'deliveryAssignments'
};

const defaultPartners: DeliveryPartner[] = [
  { id: 'dp-101', name: 'Aarav Logistics', phone: '+91-9876543210', rating: 4.7, completedDeliveries: 128, status: 'available' },
  { id: 'dp-102', name: 'Meera Express', phone: '+91-9876501234', rating: 4.5, completedDeliveries: 91, status: 'busy' },
  { id: 'dp-103', name: 'Kiran Movers', phone: '+91-9988776655', rating: 4.8, completedDeliveries: 201, status: 'available' },
  { id: 'dp-104', name: 'Rahul Riders', phone: '+91-9090909090', rating: 4.2, completedDeliveries: 57, status: 'available' }
];

const readFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeToStorage = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const DeliveryPartnerPage: React.FC<DeliveryPartnerPageProps> = ({ user }) => {
  const [partners] = useState<DeliveryPartner[]>(defaultPartners);
  const [requests, setRequests] = useState<DeliveryRequest[]>(() => readFromStorage<DeliveryRequest[]>(STORAGE_KEYS.requests, []));
  const [assignments, setAssignments] = useState<DeliveryAssignmentStorageItem[]>(() => readFromStorage<DeliveryAssignmentStorageItem[]>(STORAGE_KEYS.assignments, []));

  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [productIdInput, setProductIdInput] = useState<string>('');
  const [productTitleInput, setProductTitleInput] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    writeToStorage(STORAGE_KEYS.requests, requests);
  }, [requests]);

  useEffect(() => {
    writeToStorage(STORAGE_KEYS.assignments, assignments);
  }, [assignments]);

  const availablePartners = useMemo(() => partners.filter(p => p.status === 'available'), [partners]);

  const pendingRequests = useMemo(() => requests.filter(r => r.status === 'pending' || r.status === 'negotiating'), [requests]);
  const ongoingDeliveries = useMemo(() => requests.filter(r => r.status === 'assigned' || r.status === 'ongoing'), [requests]);
  const completedDeliveries = useMemo(() => requests.filter(r => r.status === 'completed'), [requests]);

  const selectedPartner = useMemo(() => partners.find(p => p.id === selectedPartnerId) || null, [partners, selectedPartnerId]);

  const startRequestForPartner = (partnerId: string) => {
    setSelectedPartnerId(partnerId);
  };

  const cancelRequest = () => {
    setSelectedPartnerId(null);
    setProductIdInput('');
    setProductTitleInput('');
    setAmountInput('');
  };

  const handleCreateRequest = async () => {
    if (!selectedPartner || !productIdInput || !productTitleInput) return;
    setIsSubmitting(true);
    const newReq: DeliveryRequest = {
      id: `req-${Date.now()}`,
      productId: productIdInput.trim(),
      productTitle: productTitleInput.trim(),
      donorId: user?.id || 'donor-demo',
      donorName: user?.name || 'You',
      suggestedAmount: amountInput ? Number(amountInput) : undefined,
      partnerId: selectedPartner.id,
      partnerName: selectedPartner.name,
      partnerPhone: selectedPartner.phone,
      status: amountInput ? 'negotiating' : 'pending',
      createdAt: new Date().toISOString()
    };
    setRequests(prev => [newReq, ...prev]);
    setIsSubmitting(false);
    cancelRequest();
  };

  const partnerAccept = (requestId: string, acceptedAmount?: number) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'assigned', suggestedAmount: acceptedAmount ?? r.suggestedAmount } : r));
    const req = requests.find(r => r.id === requestId);
    if (!req) return;
    const amountToStore = acceptedAmount ?? req.suggestedAmount ?? 0;
    const item: DeliveryAssignmentStorageItem = {
      id: req.id,
      partnerId: req.partnerId || '',
      productId: req.productId,
      amount: amountToStore,
      status: 'assigned'
    };
    setAssignments(prev => [item, ...prev]);
  };

  const partnerDecline = (requestId: string) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'declined' } : r));
  };

  const markOngoing = (requestId: string) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'ongoing' } : r));
    setAssignments(prev => prev.map(a => a.id === requestId ? { ...a, status: 'ongoing' } : a));
  };

  const markCompleted = (requestId: string) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'completed' } : r));
    setAssignments(prev => prev.map(a => a.id === requestId ? { ...a, status: 'completed' } : a));
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Delivery Partner</h1>
      </div>

      {/* Available Delivery Partners */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-3">Available Delivery Partners</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {partners.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <UserIcon className="w-5 h-5 text-gray-500" />
                    <span className="font-semibold text-gray-800">{p.name}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{p.phone}</span>
                  </div>
                  <div className="text-sm text-gray-600">Rating: {p.rating.toFixed(1)} • {p.completedDeliveries} completed</div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${p.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {p.status === 'available' ? 'Available' : 'Busy'}
                </span>
              </div>
              <div className="mt-4 flex items-center space-x-2">
                <button
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${p.status === 'available' ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                  onClick={() => p.status === 'available' && startRequestForPartner(p.id)}
                  disabled={p.status !== 'available'}
                >
                  Request Pickup
                </button>
              </div>
              {selectedPartnerId === p.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
                  <div className="text-sm font-medium text-gray-700">Suggest delivery amount and enter product details</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Product ID" value={productIdInput} onChange={(e) => setProductIdInput(e.target.value)} />
                    <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Product Title" value={productTitleInput} onChange={(e) => setProductTitleInput(e.target.value)} />
                    <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 text-sm">
                      <HandCoins className="w-4 h-4 text-gray-500 mr-2" />
                      <input className="w-full outline-none" type="number" min="0" placeholder="Amount (optional)" value={amountInput} onChange={(e) => setAmountInput(e.target.value)} />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="px-3 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50" onClick={handleCreateRequest} disabled={isSubmitting || !productIdInput || !productTitleInput}>
                      {isSubmitting ? <span className="inline-flex items-center"><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending...</span> : 'Send Request'}
                    </button>
                    <button className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300" onClick={cancelRequest}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Requests Pending */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-3">Requests Pending</h2>
        {pendingRequests.length === 0 ? (
          <div className="text-sm text-gray-600">No pending requests.</div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-800">{r.productTitle} <span className="text-gray-400">({r.productId})</span></div>
                    <div className="text-sm text-gray-600">Partner: {r.partnerName} • {r.partnerPhone}</div>
                    {r.suggestedAmount !== undefined && (
                      <div className="text-sm text-gray-700">Suggested Amount: ₹{r.suggestedAmount}</div>
                    )}
                    <div className="text-xs text-gray-500">Status: {r.status === 'negotiating' ? 'Negotiating' : 'Pending'}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {r.status === 'negotiating' ? (
                      <>
                        <button className="px-3 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700" onClick={() => partnerAccept(r.id, r.suggestedAmount)}>
                          Accept
                        </button>
                        <button className="px-3 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200" onClick={() => partnerDecline(r.id)}>
                          Decline
                        </button>
                      </>
                    ) : (
                      <div className="text-xs text-gray-500 inline-flex items-center"><Clock className="w-4 h-4 mr-1" />Waiting for partner...</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Ongoing Deliveries */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-3">Ongoing Deliveries</h2>
        {ongoingDeliveries.length === 0 ? (
          <div className="text-sm text-gray-600">No ongoing deliveries.</div>
        ) : (
          <div className="space-y-3">
            {ongoingDeliveries.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-800">{r.productTitle} <span className="text-gray-400">({r.productId})</span></div>
                    <div className="text-sm text-gray-600">Partner: {r.partnerName} • {r.partnerPhone}</div>
                    <div className="text-sm text-gray-700">Amount: ₹{r.suggestedAmount ?? 0}</div>
                    <div className="text-xs text-gray-500 inline-flex items-center"><PackageCheck className="w-4 h-4 mr-1" />Delivery Partner Assigned ✅</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {r.status === 'assigned' && (
                      <button className="px-3 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700" onClick={() => markOngoing(r.id)}>
                        Start Delivery
                      </button>
                    )}
                    {r.status !== 'completed' && (
                      <button className="px-3 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700" onClick={() => markCompleted(r.id)}>
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Deliveries */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-3">Completed Deliveries</h2>
        {completedDeliveries.length === 0 ? (
          <div className="text-sm text-gray-600">No completed deliveries yet.</div>
        ) : (
          <div className="space-y-3">
            {completedDeliveries.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-800">{r.productTitle} <span className="text-gray-400">({r.productId})</span></div>
                    <div className="text-sm text-gray-600">Partner: {r.partnerName} • {r.partnerPhone}</div>
                    <div className="text-sm text-gray-700">Amount: ₹{r.suggestedAmount ?? 0}</div>
                  </div>
                  <div className="inline-flex items-center text-green-700 text-sm bg-green-50 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Completed
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Declined Requests */}
      {requests.some(r => r.status === 'declined') && (
        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Declined</h2>
          <div className="space-y-3">
            {requests.filter(r => r.status === 'declined').map(r => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-800">{r.productTitle} <span className="text-gray-400">({r.productId})</span></div>
                    <div className="text-sm text-gray-600">Partner: {r.partnerName} • {r.partnerPhone}</div>
                    <div className="text-xs text-red-600 inline-flex items-center"><XCircle className="w-4 h-4 mr-1" />Declined</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default DeliveryPartnerPage;


