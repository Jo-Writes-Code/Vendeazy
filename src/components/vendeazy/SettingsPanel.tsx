import React, { useState, useEffect } from 'react';
import {
  Settings, Users, Shield, Bell, Database, Globe, Lock,
  Save, ChevronRight, User, Mail, Phone, Eye, EyeOff,
  Key, Clock, FileText, Plus, X, Loader2, CheckCircle,
  AlertCircle, UserPlus, Send,
} from 'lucide-react';
import { useAuth, UserProfile, UserRole, TeamInvitation } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

const roleColors: Record<string, string> = {
  founder: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  operations: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  refill: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  technician: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

const rolePermissions: Record<string, string[]> = {
  founder: ['Dashboard', 'Machines', 'Transactions', 'Inventory', 'Maintenance', 'Analytics', 'Alerts', 'Settings'],
  operations: ['Dashboard', 'Machines', 'Transactions', 'Inventory', 'Maintenance', 'Analytics', 'Alerts'],
  refill: ['Inventory', 'Machines (view only)'],
  technician: ['Maintenance', 'Machines'],
};

const roleLabels: Record<string, string> = {
  founder: 'Founder',
  operations: 'Operations Manager',
  refill: 'Refill Staff',
  technician: 'Technician',
};

const SettingsPanel: React.FC = () => {
  const { profile, getTeamMembers, getInvitations, inviteTeamMember, logAuditEvent } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'system' | 'audit'>('users');
  const [teamMembers, setTeamMembers] = useState<UserProfile[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [auditEntries, setAuditEntries] = useState<any[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [loadingAudit, setLoadingAudit] = useState(false);

  // Invite form state
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('operations');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteMsg, setInviteMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [notifications, setNotifications] = useState({
    lowStock: true,
    maintenance: true,
    revenue: true,
    security: true,
    email: true,
    sms: false,
  });

  const tabs = [
    { id: 'users' as const, label: 'Team & Roles', icon: Users },
    { id: 'system' as const, label: 'System Config', icon: Settings },
    { id: 'audit' as const, label: 'Audit Log', icon: FileText },
  ];

  // Fetch team members when tab is active
  useEffect(() => {
    if (activeTab === 'users') {
      loadTeam();
    } else if (activeTab === 'audit') {
      loadAudit();
    }
  }, [activeTab]);

  const loadTeam = async () => {
    setLoadingTeam(true);
    const members = await getTeamMembers();
    const invites = await getInvitations();
    setTeamMembers(members);
    setInvitations(invites);
    setLoadingTeam(false);
  };

  const loadAudit = async () => {
    setLoadingAudit(true);
    try {
      const { data } = await supabase
        .from('audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);
      setAuditEntries(data || []);
    } catch (err) {
      console.error('Load audit error:', err);
    }
    setLoadingAudit(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteMsg(null);

    if (!inviteEmail || !inviteName) {
      setInviteMsg({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    setInviteLoading(true);
    const { error } = await inviteTeamMember(inviteEmail, inviteName, inviteRole);
    setInviteLoading(false);

    if (error) {
      setInviteMsg({ type: 'error', text: error });
    } else {
      setInviteMsg({ type: 'success', text: `Invitation sent to ${inviteEmail}. They can now register with this email.` });
      setInviteEmail('');
      setInviteName('');
      setInviteRole('operations');
      loadTeam();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">System configuration, user management, and audit trail</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#141d2e] rounded-lg p-1 border border-white/5 w-fit">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Invite Section */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Team Members</h2>
            {profile?.role === 'founder' && (
              <button
                onClick={() => setShowInviteForm(!showInviteForm)}
                className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Invite Member
              </button>
            )}
          </div>

          {/* Invite Form */}
          {showInviteForm && (
            <form onSubmit={handleInvite} className="bg-[#141d2e] border border-sky-500/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Send className="w-4 h-4 text-sky-400" />
                  Invite Team Member
                </h3>
                <button type="button" onClick={() => setShowInviteForm(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {inviteMsg && (
                <div className={`flex items-start gap-2.5 p-3 rounded-lg border ${
                  inviteMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'
                }`}>
                  {inviteMsg.type === 'success' ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <p className={`text-sm ${inviteMsg.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>{inviteMsg.text}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                  <input
                    type="text"
                    value={inviteName}
                    onChange={e => setInviteName(e.target.value)}
                    placeholder="Team member name"
                    className="w-full px-3 py-2.5 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Email Address</label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                    placeholder="email@vendeazy.co.tz"
                    className="w-full px-3 py-2.5 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Role</label>
                  <select
                    value={inviteRole}
                    onChange={e => setInviteRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2.5 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
                  >
                    <option value="operations">Operations Manager</option>
                    <option value="refill">Refill Staff</option>
                    <option value="technician">Technician</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={inviteLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {inviteLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Send Invitation
                </button>
                <button
                  type="button"
                  onClick={() => setShowInviteForm(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Team Members Grid */}
          {loadingTeam ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teamMembers.map(member => (
                <div key={member.id} className="bg-[#141d2e] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${
                      member.role === 'founder' ? 'from-violet-500 to-purple-600' :
                      member.role === 'operations' ? 'from-sky-500 to-blue-600' :
                      member.role === 'refill' ? 'from-emerald-500 to-teal-600' :
                      'from-amber-500 to-orange-600'
                    } flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-sm">{member.full_name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="text-sm font-semibold text-white">{member.full_name}</h3>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${roleColors[member.role]}`}>
                          {roleLabels[member.role] || member.role}
                        </span>
                        {member.id === profile?.id && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-white/10 text-gray-300">You</span>
                        )}
                      </div>
                      <div className="space-y-1 text-xs text-gray-400">
                        <p className="flex items-center gap-1.5"><Mail className="w-3 h-3" />{member.email}</p>
                        {member.phone && (
                          <p className="flex items-center gap-1.5"><Phone className="w-3 h-3" />{member.phone}</p>
                        )}
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3" />
                          Joined {new Date(member.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-white/5">
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Permissions</p>
                        <div className="flex flex-wrap gap-1">
                          {(rolePermissions[member.role] || []).map(perm => (
                            <span key={perm} className="text-[10px] px-1.5 py-0.5 bg-white/5 text-gray-400 rounded">{perm}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {teamMembers.length === 0 && (
                <div className="col-span-2 text-center py-8">
                  <Users className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No team members yet</p>
                  <p className="text-gray-500 text-xs mt-1">Invite your first team member to get started</p>
                </div>
              )}
            </div>
          )}

          {/* Pending Invitations */}
          {invitations.filter(i => i.status === 'pending').length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-3">Pending Invitations</h3>
              <div className="space-y-2">
                {invitations.filter(i => i.status === 'pending').map(inv => (
                  <div key={inv.id} className="flex items-center gap-3 p-3 bg-[#141d2e] border border-amber-500/10 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center">
                      <Mail className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">{inv.full_name} <span className="text-gray-500">({inv.email})</span></p>
                      <p className="text-[11px] text-gray-500">
                        Invited as <span className={`font-medium ${roleColors[inv.role]?.split(' ')[1] || 'text-gray-400'}`}>{roleLabels[inv.role]}</span>
                        {' '}&middot; Expires {new Date(inv.expires_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-500/15 text-amber-400 rounded text-[10px] font-bold uppercase">Pending</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* System Config Tab */}
      {activeTab === 'system' && (
        <div className="space-y-6">
          <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Bell className="w-4 h-4 text-sky-400" />
              Notification Settings
            </h3>
            <div className="space-y-3">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-300 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()} Alerts</span>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, [key]: !value }))}
                    className={`w-11 h-6 rounded-full transition-colors relative ${value ? 'bg-sky-500' : 'bg-gray-700'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${value ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Database className="w-4 h-4 text-sky-400" />
              System Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Platform Version', value: 'Vendeazy v1.0.0' },
                { label: 'Database', value: 'Cloud (Supabase)' },
                { label: 'Authentication', value: 'Supabase Auth + RBAC' },
                { label: 'API Status', value: 'Operational' },
                { label: 'Data Retention', value: '24 months' },
                { label: 'Currency', value: 'TZS (Tanzanian Shilling)' },
              ].map(item => (
                <div key={item.label} className="bg-[#0f1623] rounded-lg p-3">
                  <p className="text-[11px] text-gray-500 uppercase tracking-wider">{item.label}</p>
                  <p className="text-sm text-white font-medium mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <button className="flex items-center gap-2 px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      )}

      {/* Audit Log Tab */}
      {activeTab === 'audit' && (
        <div className="bg-[#141d2e] border border-white/5 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold">Activity Log</h3>
              <p className="text-xs text-gray-400 mt-1">Security audit trail</p>
            </div>
            <button
              onClick={loadAudit}
              className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
            >
              Refresh
            </button>
          </div>
          {loadingAudit ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {auditEntries.length > 0 ? auditEntries.map((entry, i) => (
                <div key={entry.id || i} className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.02] transition-colors">
                  <span className="text-xs text-gray-500 font-mono w-16 flex-shrink-0">
                    {new Date(entry.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    entry.action?.includes('Sign') ? 'bg-sky-400' :
                    entry.action?.includes('Invite') ? 'bg-violet-400' :
                    entry.action?.includes('Export') ? 'bg-emerald-400' :
                    'bg-gray-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{entry.action}</p>
                    {entry.details && <p className="text-[11px] text-gray-500 truncate">{entry.details}</p>}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{entry.user_email}</span>
                </div>
              )) : (
                <div className="text-center py-8">
                  <FileText className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No audit entries yet</p>
                  <p className="text-gray-500 text-xs mt-1">Actions will be logged here automatically</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SettingsPanel;
