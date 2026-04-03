import React, { useState } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import { generateDemoData, generateSpecificTestUsers } from '../../utils/demoDataGenerator';
import { useAuth } from '../../contexts/AuthContext';

export const AdminSettings = () => {
  const { isMaintenanceMode, setMaintenanceMode } = useAdmin();
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingSpecific, setIsGeneratingSpecific] = useState(false);

  const handleGenerateDemoData = async () => {
    if (!user) return;
    
    setIsGenerating(true);
    try {
      await generateDemoData(user.uid);
      // Use a simple state for success message instead of alert
      setSuccessMessage("Demo data generated successfully! Please refresh the page to see the changes.");
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error) {
      console.error("Failed to generate demo data:", error);
      setErrorMessage("Failed to generate demo data. Check the console for details.");
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSpecificUsers = async () => {
    setIsGeneratingSpecific(true);
    try {
      await generateSpecificTestUsers();
      setSuccessMessage("Specific test users (admin, owner, visitor) generated successfully! Check console for details.");
      setTimeout(() => setSuccessMessage(null), 8000);
    } catch (error) {
      console.error("Failed to generate specific test users:", error);
      setErrorMessage("Failed to generate specific test users. Check the console for details.");
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setIsGeneratingSpecific(false);
    }
  };

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Configure global platform settings and maintenance modes.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden max-w-2xl">
        <div className="px-6 py-5 border-b border-slate-200 bg-white">
          <h2 className="text-lg font-semibold text-slate-900">System Controls</h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between p-5 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <h3 className="font-semibold text-slate-900 text-base">Maintenance Mode</h3>
              <p className="text-sm text-slate-500 mt-1">
                When active, the public site will display a maintenance page. Admin portal remains accessible.
              </p>
            </div>
            <button
              onClick={() => setMaintenanceMode(!isMaintenanceMode)}
              className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isMaintenanceMode ? 'bg-red-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  isMaintenanceMode ? 'translate-x-8' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          
          {isMaintenanceMode && (
            <div className="p-5 bg-red-50 rounded-xl border border-red-100 flex items-start gap-3">
              <span className="material-symbols-outlined text-red-600 mt-0.5">warning</span>
              <div>
                <h4 className="text-sm font-bold text-red-800">Maintenance Mode is Active</h4>
                <p className="text-sm text-red-700 mt-1">
                  Users cannot access the main platform right now. Ensure you turn this off once updates are complete.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-5 bg-blue-50 rounded-xl border border-blue-100">
            <div>
              <h3 className="font-semibold text-blue-900 text-base">Demo Data Generation</h3>
              <p className="text-sm text-blue-700 mt-1">
                Populate the database with realistic demo data for testing purposes.
              </p>
            </div>
            <button
              onClick={handleGenerateDemoData}
              disabled={isGenerating}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isGenerating ? 'Generating...' : 'Generate Data'}
            </button>
          </div>

          <div className="flex items-center justify-between p-5 bg-purple-50 rounded-xl border border-purple-100">
            <div>
              <h3 className="font-semibold text-purple-900 text-base">Specific Test Users</h3>
              <p className="text-sm text-purple-700 mt-1">
                Creates admin, owner (with 6 properties), and visitor (with 4 bookings) users.
                <br />
                <span className="font-medium text-xs">Emails: admin@shelterbee.com, owner@shelterbee.com, visitor@shelterbee.com</span>
                <br />
                <span className="font-medium text-xs">Passwords: AdminPassword123!, OwnerPassword123!, VisitorPassword123!</span>
              </p>
            </div>
            <button
              onClick={handleGenerateSpecificUsers}
              disabled={isGeneratingSpecific}
              className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {isGeneratingSpecific ? 'Generating...' : 'Create Test Users'}
            </button>
          </div>
          
          {successMessage && (
            <div className="p-4 bg-green-50 text-green-700 rounded-xl border border-green-200 text-sm font-medium">
              {successMessage}
            </div>
          )}
          
          {errorMessage && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 text-sm font-medium">
              {errorMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
