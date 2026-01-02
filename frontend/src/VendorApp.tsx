
import React, { useState } from 'react';
import { VendorsDashboard } from '@/components/VendorsDashboard';
import { VendorProfile } from '@/components/VendorProfile';
import { vendors as initialVendors } from '@/data/mockData';
import { Vendor, VendorStatus } from '@/types/types';
import { Header } from '@/components/Header';
import { Toast, ToastType } from '@/components/ui/Toast';
import { calculateCredibilityScore } from '@/utils/utils';

const VendorApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard'>('dashboard');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  
  // Initialize vendors with recalculated credibility scores
  const [vendors, setVendors] = useState<Vendor[]>(() => 
    initialVendors.map(v => ({
      ...v,
      credibilityScore: calculateCredibilityScore(v)
    }))
  );

  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({
    message: '',
    type: 'info',
    isVisible: false,
  });

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type, isVisible: true });
  };

  const closeToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  const handleSelectVendor = (vendor: Vendor) => {
    setSelectedVendor(vendor);
  };

  const handleBackToList = () => {
    setSelectedVendor(null);
  };

  const handleSuspendVendors = (vendorIds: string[], reason: string, days: number) => {
    const newVendors = vendors.map(v =>
      vendorIds.includes(v.id) ? { ...v, status: VendorStatus.Suspended } : v
    );
    setVendors(newVendors);
    if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
        setSelectedVendor(prev => prev ? { ...prev, status: VendorStatus.Suspended } : null);
    }
    showToast(`Successfully suspended ${vendorIds.length} vendor(s).`, 'success');
  };

  const handleBanVendors = (vendorIds: string[]) => {
     const newVendors = vendors.map(v =>
        vendorIds.includes(v.id) ? { ...v, status: VendorStatus.Banned } : v
      );
    setVendors(newVendors);
     if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
        setSelectedVendor(prev => prev ? { ...prev, status: VendorStatus.Banned } : null);
    }
    showToast(`Successfully banned ${vendorIds.length} vendor(s).`, 'error');
  };

  const handleActivateVendors = (vendorIds: string[]) => {
    const newVendors = vendors.map(v =>
      vendorIds.includes(v.id) ? { ...v, status: VendorStatus.Active } : v
    );
    setVendors(newVendors);
    if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
        setSelectedVendor(prev => prev ? { ...prev, status: VendorStatus.Active } : null);
    }
    showToast(`Successfully reactivated ${vendorIds.length} vendor(s).`, 'success');
  };

  const handleUpdateVendor = (updatedVendor: Vendor) => {
    const vendorWithScore = {
        ...updatedVendor,
        credibilityScore: calculateCredibilityScore(updatedVendor)
    };

    const newVendors = vendors.map(v => v.id === updatedVendor.id ? vendorWithScore : v);
    setVendors(newVendors);
    if (selectedVendor && selectedVendor.id === updatedVendor.id) {
      setSelectedVendor(vendorWithScore);
    }
  };

  const handleNavigate = (view: 'dashboard') => {
      setCurrentView(view);
      setSelectedVendor(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <Header currentView={currentView} onNavigate={handleNavigate} />
      <main className="p-4 sm:p-6 lg:p-8">
        {selectedVendor ? (
          <VendorProfile 
            vendor={selectedVendor} 
            onBack={handleBackToList}
            onSuspend={handleSuspendVendors}
            onBan={handleBanVendors}
            onActivate={handleActivateVendors}
            onUpdate={handleUpdateVendor}
            showToast={showToast}
          />
        ) : (
          <VendorsDashboard 
              vendors={vendors} 
              onSelectVendor={handleSelectVendor}
              onSuspend={handleSuspendVendors}
              onBan={handleBanVendors}
              onActivate={handleActivateVendors}
          />
        )}
      </main>
      <Toast 
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={closeToast}
      />
    </div>
  );
};

export default VendorApp;
