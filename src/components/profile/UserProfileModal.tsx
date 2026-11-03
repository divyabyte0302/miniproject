import React from 'react';
import {
  User,
  X,
  CheckCircle2,
  ShieldCheck,
  Heart,
  Phone,
  Mail,
  Calendar,
  AlertCircle,
  Save,
  QrCode,
  Download,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { UserProfile } from '../../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const [user, setUser] = React.useState<UserProfile>(storage.getUser());
  const [fullName, setFullName] = React.useState(user.fullName || 'Divya Sharma');
  const [dateOfBirth, setDateOfBirth] = React.useState(user.dateOfBirth || '2005-02-03');
  const [gender, setGender] = React.useState(user.gender || 'Female');
  const [bloodGroup, setBloodGroup] = React.useState(user.bloodGroup || 'B+');
  const [phone, setPhone] = React.useState(
    user.phone && !user.phone.includes('555') ? user.phone : '8610346459'
  );
  const [emergencyContactName, setEmergencyContactName] = React.useState(
    user.emergencyContactName && !user.emergencyContactName.includes('Raj Sharma')
      ? user.emergencyContactName
      : 'Primary Emergency Contact'
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = React.useState(
    user.emergencyContactPhone && !user.emergencyContactPhone.includes('555')
      ? user.emergencyContactPhone
      : '8610346459'
  );
  const [allergies, setAllergies] = React.useState('Penicillin, Seasonal Oak Pollen');
  const [chronicConditions, setChronicConditions] = React.useState(
    'Mild Exercise-Induced Bronchoconstriction, Controlled Pre-Hypertension'
  );

  const [isSaved, setIsSaved] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'profile' | 'medical_id'>('profile');

  React.useEffect(() => {
    if (isOpen) {
      const currentUser = storage.getUser();
      setUser(currentUser);
      setFullName(currentUser.fullName || '');
      setDateOfBirth(currentUser.dateOfBirth || '2005-02-03');
      setGender(currentUser.gender || 'Female');
      setBloodGroup(currentUser.bloodGroup || 'B+');
      setPhone(
        currentUser.phone && !currentUser.phone.includes('555')
          ? currentUser.phone
          : '8610346459'
      );
      setEmergencyContactName(
        currentUser.emergencyContactName && !currentUser.emergencyContactName.includes('Raj Sharma')
          ? currentUser.emergencyContactName
          : 'Primary Emergency Contact'
      );
      setEmergencyContactPhone(
        currentUser.emergencyContactPhone && !currentUser.emergencyContactPhone.includes('555')
          ? currentUser.emergencyContactPhone
          : '8610346459'
      );
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.trim() || '8610346459';
    const cleanEmergencyPhone = emergencyContactPhone.trim() || '8610346459';
    const cleanEmergencyName = emergencyContactName.trim() || 'Primary Emergency Contact';

    const updated: UserProfile = {
      ...user,
      fullName: fullName.trim() || 'User Profile',
      dateOfBirth,
      gender,
      bloodGroup,
      phone: cleanPhone,
      emergencyContactName: cleanEmergencyName,
      emergencyContactPhone: cleanEmergencyPhone,
      profileCompletion: 98,
      updatedAt: new Date().toISOString(),
    };

    // 1. Update storage user
    storage.updateUser(updated);

    // 2. Synchronize registered emergency contacts list (ensuring no 555 dummy numbers exist)
    const existingContacts = storage.getEmergencyContacts();
    const nonDummyContacts = existingContacts.filter(
      (c) => !c.phone.includes('555') && !c.phone.includes('987-6543') && !c.phone.includes('321-7654')
    );

    if (nonDummyContacts.length > 0) {
      nonDummyContacts[0].name = cleanEmergencyName;
      nonDummyContacts[0].phone = cleanEmergencyPhone;
      storage.setEmergencyContacts(nonDummyContacts);
    } else {
      storage.setEmergencyContacts([
        {
          id: `contact_${Date.now()}`,
          userId: user.uid,
          name: cleanEmergencyName,
          relationship: 'Primary Contact / Caregiver',
          phone: cleanEmergencyPhone,
          email: 'contact@example.com',
          notifyOnSos: true,
          notifyOnCriticalAlert: true,
        },
      ]);
    }

    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center border border-emerald-500/30 text-sm">
              {fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                {fullName}
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Profile Complete 98%
                </span>
              </h2>
              <p className="text-xs text-slate-400">Continuous Personal Health & Emergency Identity</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 border-b border-slate-800 flex items-center gap-4 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2.5 transition-colors border-b-2 ${
              activeTab === 'profile'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Edit Health Profile
          </button>
          <button
            onClick={() => setActiveTab('medical_id')}
            className={`pb-2.5 transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'medical_id'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Emergency Medical ID
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === 'profile' ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Email (Primary Account)
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full bg-slate-950/60 border border-slate-800/60 rounded-xl px-3.5 py-2 text-xs text-slate-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Blood Group
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Emergency Contact Name
                  </label>
                  <input
                    type="text"
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Emergency Contact Phone
                    </label>
                    {emergencyContactPhone && (
                      <a
                        href={`tel:${emergencyContactPhone}`}
                        className="px-2 py-0.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-[10px] font-bold font-mono flex items-center gap-1 transition-all shadow-sm"
                        title="Initiate immediate browser-native phone call"
                      >
                        <Phone className="w-3 h-3 text-rose-400" />
                        <span>Quick-Dial</span>
                      </a>
                    )}
                  </div>
                  <input
                    type="tel"
                    value={emergencyContactPhone}
                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Known Allergies
                  </label>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Chronic Conditions / Clinical Baseline Notes
                </label>
                <textarea
                  value={chronicConditions}
                  onChange={(e) => setChronicConditions(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Data stored locally and encrypted in Firestore profile collection
                </span>
                <button
                  type="submit"
                  disabled={isSaved}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
                >
                  {isSaved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{isSaved ? 'Changes Saved!' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          ) : (
            /* Emergency Medical ID Card View */
            <div className="space-y-4">
              <div className="p-6 bg-gradient-to-br from-rose-950/70 via-slate-900 to-slate-950 rounded-2xl border-2 border-rose-500/60 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-rose-500 text-slate-950 font-black flex items-center justify-center text-sm">
                      +
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                        First Responder Medical ID
                      </h3>
                      <p className="text-[10px] text-rose-300">LifeSphere AI Emergency Card</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-rose-500 text-slate-950 text-xs font-black font-mono">
                    BLOOD: {bloodGroup}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Patient Name</span>
                    <p className="font-bold text-white mt-0.5">{fullName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Date of Birth</span>
                    <p className="font-mono text-slate-200 mt-0.5">{dateOfBirth} (Age 21)</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Emergency Contact</span>
                    <p className="font-bold text-white mt-0.5">{emergencyContactName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="font-mono text-cyan-300 text-[11px]">{emergencyContactPhone}</p>
                      {emergencyContactPhone && (
                        <a
                          href={`tel:${emergencyContactPhone}`}
                          className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white rounded-md text-[10px] font-bold font-mono flex items-center gap-1 transition-all shadow-sm"
                          title="Initiate browser-native phone call"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          <span>Quick-Dial</span>
                        </a>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Primary Physician</span>
                    <p className="font-bold text-white mt-0.5">Dr. Sarah Mitchell, MD</p>
                    <p className="text-[10px] text-slate-400">Pacific Integrative Clinic</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] text-rose-400 uppercase font-bold block">Allergies & Reactions:</span>
                    <p className="text-slate-200 mt-0.5">{allergies}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-400 uppercase font-bold block">Medical Baseline:</span>
                    <p className="text-slate-200 mt-0.5">{chronicConditions}</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 text-center">
                This emergency medical ID can be accessed from the Android lock screen emergency widget.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
