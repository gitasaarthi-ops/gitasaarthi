'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  BookOpen, 
  Landmark, 
  Sparkles, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Clock, 
  MapPin, 
  ExternalLink,
  Check,
  ShieldAlert
} from 'lucide-react';
import PortalHeader from './PortalHeader';
import { PORTAL_TEMPLES, PORTAL_POOJAS, Temple, PoojaService } from '../../../data/portalData';
import { FEATURED_SHLOKAS } from '../../../data/shlokas';
import { DEFAULT_ADMINS } from '../../../lib/adminAuth';

interface ContentAdminPortalScreenProps {
  onLogout?: () => void;
}

export default function ContentAdminPortalScreen({ onLogout }: ContentAdminPortalScreenProps) {
  const [activeTab, setActiveTab] = useState<'shlokas' | 'temples' | 'poojas' | 'articles'>('shlokas');
  const [temples, setTemples] = useState<Temple[]>(PORTAL_TEMPLES);
  const [poojas, setPoojas] = useState<PoojaService[]>(PORTAL_POOJAS);
  const [searchQuery, setSearchQuery] = useState('');

  // Add Temple Modal state
  const [showAddTempleModal, setShowAddTempleModal] = useState(false);
  const [templeForm, setTempleForm] = useState<Partial<Temple>>({
    nameEn: '',
    nameTe: '',
    nameHi: '',
    deity: '',
    location: '',
    state: '',
    darshanTimings: '',
    imageUrl: '',
    descriptionEn: '',
    descriptionTe: '',
    descriptionHi: '',
    isFeatured: true
  });

  // Add Pooja Modal state
  const [showAddPoojaModal, setShowAddPoojaModal] = useState(false);
  const [poojaForm, setPoojaForm] = useState<Partial<PoojaService>>({
    templeId: temples[0]?.id || 'tirupati_balaji',
    titleEn: '',
    titleTe: '',
    titleHi: '',
    duration: '1 Hour',
    priceInr: 501,
    significanceEn: '',
    significanceTe: '',
    imageUrl: '',
    isAvailable: true
  });

  const contentAdmin = DEFAULT_ADMINS[1]; // Content Admin

  const handleSaveTemple = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templeForm.nameEn || !templeForm.location) return;

    const newTemple: Temple = {
      id: templeForm.id || `temple-${Date.now()}`,
      nameEn: templeForm.nameEn || '',
      nameTe: templeForm.nameTe || templeForm.nameEn || '',
      nameHi: templeForm.nameHi || templeForm.nameEn || '',
      deity: templeForm.deity || 'Supreme Divine',
      location: templeForm.location || '',
      state: templeForm.state || 'India',
      darshanTimings: templeForm.darshanTimings || '06:00 AM - 09:00 PM',
      imageUrl: templeForm.imageUrl || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
      descriptionEn: templeForm.descriptionEn || '',
      descriptionTe: templeForm.descriptionTe || '',
      descriptionHi: templeForm.descriptionHi || '',
      isFeatured: templeForm.isFeatured ?? true
    };

    setTemples(prev => [newTemple, ...prev]);
    setShowAddTempleModal(false);
    alert(`Temple "${newTemple.nameEn}" added to catalog.`);
  };

  const handleSavePooja = (e: React.FormEvent) => {
    e.preventDefault();
    if (!poojaForm.titleEn) return;

    const newPooja: PoojaService = {
      id: poojaForm.id || `pooja-${Date.now()}`,
      templeId: poojaForm.templeId || temples[0].id,
      titleEn: poojaForm.titleEn || '',
      titleTe: poojaForm.titleTe || poojaForm.titleEn || '',
      titleHi: poojaForm.titleHi || poojaForm.titleEn || '',
      duration: poojaForm.duration || '1 Hour',
      priceInr: Number(poojaForm.priceInr) || 0,
      significanceEn: poojaForm.significanceEn || '',
      significanceTe: poojaForm.significanceTe || '',
      imageUrl: poojaForm.imageUrl || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80',
      isAvailable: true
    };

    setPoojas(prev => [newPooja, ...prev]);
    setShowAddPoojaModal(false);
    alert(`Pooja service "${newPooja.titleEn}" added.`);
  };

  return (
    <div className="min-h-screen bg-[#13100B] text-[#E8D4A2] flex flex-col font-sans">
      <PortalHeader
        currentPortal="content"
        adminRole="content_admin"
        adminName={contentAdmin.fullName}
        onLogout={onLogout || (() => { window.location.href = '/portal'; })}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#211A0E] via-[#2D2313] to-[#211A0E] border border-amber-800/60 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  Content Management Authority • content.gitasaarthi.com
                </span>
                <span className="text-[11px] text-amber-400 font-mono">
                  Role: content_admin
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-white mt-1">
                Sacred Content & Pilgrim Knowledge Admin
              </h1>
              <p className="text-xs sm:text-sm text-[#D1C2A5] max-w-2xl mt-1">
                Curate the 700 Bhagavad Gita verses, Vedic translations, audio sync mappings, sacred temple darshan schedules, and pooja listings.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-red-950/60 text-red-300 border border-red-800 px-2 py-1 rounded-xl flex items-center gap-1 font-mono">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                <span>RBAC: User & Ad settings restricted</span>
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-[#1E1810] p-1 rounded-2xl border border-[#382B1C] text-xs font-bold gap-1 overflow-x-auto">
          {[
            { id: 'shlokas', label: 'Bhagavad Gita Verses (700)', icon: BookOpen },
            { id: 'temples', label: 'Pilgrim Temples & Darshan', icon: Landmark },
            { id: 'poojas', label: 'Pooja Booking Services', icon: Sparkles },
            { id: 'articles', label: 'Spiritual Articles & Guides', icon: FileText },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-amber-700 text-white shadow-md'
                    : 'text-[#D1C2A5] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: GITA SHLOKAS */}
        {activeTab === 'shlokas' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#D1C2A5] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search shlokas by verse, chapter, or keyword..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1E1810] border border-[#382B1C] text-xs text-white placeholder-[#D1C2A5] focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="text-xs text-[#D1C2A5] font-mono">
                Showing {FEATURED_SHLOKAS.length} canonical verses
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FEATURED_SHLOKAS
                .filter(s => s.id.includes(searchQuery) || s.shlokaSanskrit.includes(searchQuery) || s.translationEn.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(shloka => (
                  <div key={shloka.id} className="bg-[#1E1810] border border-[#382B1C] rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800">
                        Chapter {shloka.chapterNumber}, Verse {shloka.verseNumber} (BG {shloka.id})
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono">
                        ✓ Audio Synced
                      </span>
                    </div>

                    <p className="font-serif text-sm font-bold text-white whitespace-pre-line leading-relaxed">
                      {shloka.shlokaSanskrit}
                    </p>

                    <p className="text-xs text-[#D1C2A5] italic line-clamp-2">
                      &quot;{shloka.translationEn}&quot;
                    </p>

                    <div className="pt-2 border-t border-[#382B1C] flex items-center justify-between text-[11px] text-[#A3B899]">
                      <span className="font-mono text-amber-400">Telugu + Hindi Translations Linked</span>
                      <a
                        href={`/explorer?shloka=${shloka.id}`}
                        target="_blank"
                        className="text-amber-300 hover:text-white flex items-center gap-1 font-semibold"
                      >
                        <span>Preview</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 2: TEMPLES */}
        {activeTab === 'temples' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-bold text-white">Pilgrim Sacred Temples & Darshan Schedules</h3>
              <button
                onClick={() => setShowAddTempleModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Temple</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {temples.map(temple => (
                <div key={temple.id} className="bg-[#1E1810] border border-[#382B1C] rounded-2xl overflow-hidden shadow-sm flex flex-col">
                  <img src={temple.imageUrl} alt={temple.nameEn} className="w-full h-36 object-cover" />
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-amber-300 font-bold uppercase">{temple.deity}</span>
                        {temple.isFeatured && (
                          <span className="text-[9px] bg-amber-950 text-amber-300 border border-amber-800 px-1.5 py-0.5 rounded">Featured</span>
                        )}
                      </div>
                      <h4 className="font-serif font-bold text-sm text-white mt-1">{temple.nameEn}</h4>
                      <p className="text-[11px] text-[#D1C2A5] font-serif">{temple.nameTe}</p>
                      <div className="text-[11px] text-[#A3B899] flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-amber-400" />
                        <span>{temple.location}, {temple.state}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#382B1C] text-[10px] text-amber-200 font-mono">
                      <Clock className="w-3 h-3 inline mr-1 text-amber-400" />
                      {temple.darshanTimings}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: POOJAS */}
        {activeTab === 'poojas' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-bold text-white">Sacred Pooja Services & Darshan Bookings</h3>
              <button
                onClick={() => setShowAddPoojaModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add Pooja Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {poojas.map(pooja => (
                <div key={pooja.id} className="bg-[#1E1810] border border-[#382B1C] rounded-2xl p-4 flex gap-4">
                  {pooja.imageUrl && (
                    <img src={pooja.imageUrl} alt={pooja.titleEn} className="w-24 h-24 object-cover rounded-xl shrink-0" />
                  )}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-amber-300 font-bold uppercase">{pooja.templeId.replace('_', ' ')}</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">₹{pooja.priceInr}</span>
                    </div>
                    <h4 className="font-serif font-bold text-sm text-white">{pooja.titleEn}</h4>
                    <p className="text-[11px] text-[#D1C2A5]">{pooja.titleTe}</p>
                    <p className="text-xs text-[#A3B899] line-clamp-2">{pooja.significanceEn}</p>
                    <div className="text-[10px] text-amber-400 font-mono pt-1">
                      Duration: {pooja.duration}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ARTICLES */}
        {activeTab === 'articles' && (
          <div className="bg-[#1E1810] border border-[#382B1C] p-6 rounded-3xl space-y-4 text-center">
            <FileText className="w-8 h-8 text-amber-400 mx-auto" />
            <h3 className="font-serif font-bold text-base text-white">Spiritual Articles & Pilgrim Guides</h3>
            <p className="text-xs text-[#D1C2A5] max-w-lg mx-auto">
              Publish rich educational articles on Kurukshetra, the significance of Vaikunta Ekadashi, and deeper interpretations of Karma Yoga.
            </p>
            <button
              onClick={() => alert('Article drafting tool opening in next release.')}
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 text-white font-bold text-xs"
            >
              Draft New Article
            </button>
          </div>
        )}
      </div>

      {/* Add Temple Modal */}
      {showAddTempleModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1E1810] border border-amber-700/80 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-white">Add Pilgrim Temple</h3>
            <form onSubmit={handleSaveTemple} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#D1C2A5] mb-1 font-semibold">Temple Name (English)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sri Venkateswara Swamy Temple"
                  value={templeForm.nameEn}
                  onChange={e => setTempleForm({ ...templeForm, nameEn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#D1C2A5] mb-1 font-semibold">Name (Telugu)</label>
                  <input
                    type="text"
                    placeholder="శ్రీ వేంకటేశ్వర దేవస్థానం"
                    value={templeForm.nameTe}
                    onChange={e => setTempleForm({ ...templeForm, nameTe: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#D1C2A5] mb-1 font-semibold">Deity</label>
                  <input
                    type="text"
                    placeholder="e.g. Lord Venkateswara"
                    value={templeForm.deity}
                    onChange={e => setTempleForm({ ...templeForm, deity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#D1C2A5] mb-1 font-semibold">Location / City</label>
                  <input
                    type="text"
                    placeholder="Tirupati"
                    value={templeForm.location}
                    onChange={e => setTempleForm({ ...templeForm, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#D1C2A5] mb-1 font-semibold">State</label>
                  <input
                    type="text"
                    placeholder="Andhra Pradesh"
                    value={templeForm.state}
                    onChange={e => setTempleForm({ ...templeForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#D1C2A5] mb-1 font-semibold">Darshan Timings</label>
                <input
                  type="text"
                  placeholder="03:00 AM - 11:30 PM"
                  value={templeForm.darshanTimings}
                  onChange={e => setTempleForm({ ...templeForm, darshanTimings: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                />
              </div>

              <div>
                <label className="block text-[#D1C2A5] mb-1 font-semibold">Image URL (Photo)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={templeForm.imageUrl}
                  onChange={e => setTempleForm({ ...templeForm, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTempleModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md"
                >
                  Save Temple
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Pooja Modal */}
      {showAddPoojaModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1E1810] border border-amber-700/80 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-white">Add Pooja Booking Service</h3>
            <form onSubmit={handleSavePooja} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#D1C2A5] mb-1 font-semibold">Associated Temple</label>
                <select
                  value={poojaForm.templeId}
                  onChange={e => setPoojaForm({ ...poojaForm, templeId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                >
                  {temples.map(t => (
                    <option key={t.id} value={t.id}>{t.nameEn}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#D1C2A5] mb-1 font-semibold">Pooja Title (English)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sri Srinivasa Kalyanotsavam"
                  value={poojaForm.titleEn}
                  onChange={e => setPoojaForm({ ...poojaForm, titleEn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#D1C2A5] mb-1 font-semibold">Price (INR ₹)</label>
                  <input
                    type="number"
                    value={poojaForm.priceInr}
                    onChange={e => setPoojaForm({ ...poojaForm, priceInr: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#D1C2A5] mb-1 font-semibold">Duration</label>
                  <input
                    type="text"
                    placeholder="2 Hours"
                    value={poojaForm.duration}
                    onChange={e => setPoojaForm({ ...poojaForm, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#D1C2A5] mb-1 font-semibold">Spiritual Significance</label>
                <textarea
                  rows={2}
                  placeholder="Brings marital harmony and peace..."
                  value={poojaForm.significanceEn}
                  onChange={e => setPoojaForm({ ...poojaForm, significanceEn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13100B] border border-[#382B1C] text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPoojaModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md"
                >
                  Save Pooja
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
