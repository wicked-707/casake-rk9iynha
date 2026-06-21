import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Bell, Lock, User, Globe } from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'preferences', label: 'Preferences', icon: Globe },
  ];

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-forest-600 mb-2">Settings</h1>
      <p className="text-gray-600 mb-6">Manage your account preferences</p>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-cream-200">
          <div className="flex gap-1 p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                  activeTab === tab.id
                    ? 'bg-forest-50 text-forest-600'
                    : 'text-gray-600 hover:bg-cream-50'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Profile Settings */}
        {activeTab === 'profile' && (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                className="w-full md:w-1/2 px-3 py-2 border border-cream-300 rounded-lg"
                defaultValue="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                className="w-full md:w-1/2 px-3 py-2 border border-cream-300 rounded-lg"
                defaultValue="john@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                className="w-full md:w-1/2 px-3 py-2 border border-cream-300 rounded-lg"
                defaultValue="+234 123 456 7890"
              />
            </div>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-forest-600 text-white rounded-lg hover:bg-forest-700"
            >
              Save Changes
            </button>
          </div>
        )}

        {/* Security Settings */}
        {activeTab === 'security' && (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                className="w-full md:w-1/2 px-3 py-2 border border-cream-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                className="w-full md:w-1/2 px-3 py-2 border border-cream-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                className="w-full md:w-1/2 px-3 py-2 border border-cream-300 rounded-lg"
              />
            </div>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-forest-600 text-white rounded-lg hover:bg-forest-700"
            >
              Update Password
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
