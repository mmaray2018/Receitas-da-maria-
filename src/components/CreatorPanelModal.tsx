import { FormEvent, useEffect, useState } from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import {
  AuthState,
  BookingRecord,
  SiteSettings,
  SubscriberRecord,
  fetchAllBookings,
  fetchNewsletterSubscribers,
  registerFirstCreator,
  saveSiteSettings,
  signInCreator,
  signOutCreator,
  updateBookingStatus,
} from '../services/siteService';

interface CreatorPanelModalProps {
  open: boolean;
  onClose: () => void;
  authState: AuthState;
  siteSettings: SiteSettings;
  onAuthChanged: () => Promise<void>;
  onSettingsUpdated: (next: SiteSettings) => void;
}

export function CreatorPanelModal({
  open,
  onClose,
  authState,
  siteSettings,
  onAuthChanged,
  onSettingsUpdated,
}: CreatorPanelModalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [activeTab, setActiveTab] = useState<'bookings' | 'subscribers' | 'settings'>('bookings');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  useEffect(() => {
    setDraftSettings(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    if (!open) return;
    if (!authState.hasAdminRegistered) {
      setAuthMode('register');
    } else {
      setAuthMode('login');
    }
  }, [open, authState.hasAdminRegistered]);

  useEffect(() => {
    if (!open || !authState.isAdmin) return;
    setLoadingAdminData(true);
    Promise.all([fetchAllBookings(), fetchNewsletterSubscribers()])
      .then(([b, s]) => {
        setBookings(b);
        setSubscribers(s);
      })
      .finally(() => setLoadingAdminData(false));
  }, [open, authState.isAdmin]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    setSubmittingAuth(true);

    try {
      if (authMode === 'register') {
        const res = await registerFirstCreator(email, password);
        if (!res.ok) {
          setAuthError(res.message || 'No se pudo registrar la cuenta.');
        } else if (res.needsEmailConfirm) {
          setAuthMessage(res.message || 'Confirma tu correo y vuelve a iniciar sesión.');
          setAuthMode('login');
        } else {
          await onAuthChanged();
        }
      } else {
        const res = await signInCreator(email, password);
        if (!res.ok) {
          setAuthError(res.message || 'No se pudo iniciar sesión.');
        } else {
          await onAuthChanged();
        }
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleStatusChange = async (id: string | undefined, nextStatus: BookingRecord['status']) => {
    if (!id) return;
    await updateBookingStatus(id, nextStatus);
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg('');
    try {
      const updated = await saveSiteSettings(draftSettings);
      onSettingsUpdated(updated);
      setSettingsSavedMsg('Configuración guardada en Supabase para todos los visitantes.');
    } catch (err) {
      setSettingsSavedMsg(
        err instanceof Error ? err.message : 'No se pudieron guardar los ajustes.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSignOut = async () => {
    await signOutCreator();
    await onAuthChanged();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="creator-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <p className="text-xs font-medium text-stone-500">
              Gestión en la Nube · Supabase
            </p>
            <h2
              id="creator-panel-title"
              className="mt-1 font-display text-2xl font-semibold text-[#1E3524]"
            >
              Panel de Creadora · María de los Ángeles Marcos
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de creadora"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!authState.schemaReady && (
          <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-950">
            Falta ejecutar el archivo <code className="font-mono text-xs">supabase/schema.sql</code>{' '}
            en el SQL Editor de tu proyecto Supabase para activar la base de datos y el Storage.
          </div>
        )}

        {!authState.isAdmin ? (
          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4 max-w-md">
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E3524]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                {authMode === 'register'
                  ? 'Primer acceso: crea tu cuenta de administradora'
                  : 'Inicia sesión para gestionar vídeos, pedidos y cobros'}
              </span>
            </div>

            {authError && (
              <div role="alert" className="p-3 text-sm text-red-900 bg-red-50 border border-red-200 rounded-lg">
                {authError}
              </div>
            )}

            {authMessage && (
              <div className="p-3 text-sm text-[#1E3524] bg-[#F1EFEA] border border-stone-200 rounded-lg">
                {authMessage}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-stone-800 mb-1">
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@correo.es"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-stone-800 mb-1">
                Contraseña (mín. 6 caracteres)
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={submittingAuth || !authState.schemaReady}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-50"
              >
                {submittingAuth
                  ? 'Procesando...'
                  : authMode === 'register'
                    ? 'Crear cuenta de administradora'
                    : 'Entrar al panel'}
              </button>

              {!authState.hasAdminRegistered && (
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}
                  className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4"
                >
                  {authMode === 'register'
                    ? 'Ya tengo cuenta, iniciar sesión'
                    : 'Registrar primera administradora'}
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 bg-[#F1EFEA] rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md min-h-[36px] ${
                    activeTab === 'bookings' ? 'bg-white text-[#1E3524] shadow-xs' : 'text-stone-600'
                  }`}
                >
                  Pedidos ({bookings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('subscribers')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md min-h-[36px] ${
                    activeTab === 'subscribers'
                      ? 'bg-white text-[#1E3524] shadow-xs'
                      : 'text-stone-600'
                  }`}
                >
                  Lista prioritaria ({subscribers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md min-h-[36px] ${
                    activeTab === 'settings' ? 'bg-white text-[#1E3524] shadow-xs' : 'text-stone-600'
                  }`}
                >
                  Instagram y Cobros
                </button>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-600 hover:text-red-700 border border-stone-200 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cerrar sesión ({authState.userEmail})</span>
              </button>
            </div>

            {activeTab === 'bookings' && (
              <div>
                {loadingAdminData ? (
                  <p className="text-sm text-stone-500 py-8">Cargando pedidos...</p>
                ) : bookings.length === 0 ? (
                  <p className="text-sm text-stone-600 py-8 bg-[#F9F8F6] rounded-lg px-5 border border-stone-200">
                    Todavía no hay pedidos ni reservas registradas.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 bg-[#F9F8F6] border border-stone-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="text-xs font-mono text-stone-500 tabular-nums">
                            {b.reference} · {b.totalEur} € · {b.paymentMethod.toUpperCase()}
                          </p>
                          <p className="mt-1 font-semibold text-[#1E3524]">
                            {b.customerName} — {b.offerTitle} (×{b.quantity})
                          </p>
                          <p className="text-xs text-stone-600">
                            {b.customerEmail} · {b.customerPhone}
                            {b.giftRecipient ? ` · Regalo para: ${b.giftRecipient}` : ''}
                          </p>
                          {b.notes && <p className="mt-1 text-xs text-stone-500">{b.notes}</p>}
                        </div>

                        <select
                          aria-label={`Estado de ${b.reference}`}
                          value={b.status}
                          onChange={(e) =>
                            handleStatusChange(b.id, e.target.value as BookingRecord['status'])
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 rounded-lg shrink-0"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="confirmado">Confirmado</option>
                          <option value="pagado">Pagado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'subscribers' && (
              <div>
                {subscribers.length === 0 ? (
                  <p className="text-sm text-stone-600 py-8 bg-[#F9F8F6] rounded-lg px-5 border border-stone-200">
                    Aún no hay correos registrados en la lista prioritaria.
                  </p>
                ) : (
                  <div className="bg-[#F9F8F6] border border-stone-200 rounded-lg divide-y divide-stone-200">
                    {subscribers.map((sub) => (
                      <div key={sub.id} className="px-4 py-3 flex items-center justify-between text-sm">
                        <span className="font-medium text-stone-800">{sub.email}</span>
                        <span className="text-xs font-mono text-stone-500 tabular-nums">
                          {new Date(sub.createdAt).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                {settingsSavedMsg && (
                  <p className="p-3 text-xs font-medium text-[#1E3524] bg-[#F1EFEA] rounded-lg border border-stone-200">
                    {settingsSavedMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="set-ig-handle" className="block text-xs font-semibold text-stone-700 mb-1">
                      Usuario de Instagram
                    </label>
                    <input
                      id="set-ig-handle"
                      type="text"
                      value={draftSettings.instagramHandle}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-ig-url" className="block text-xs font-semibold text-stone-700 mb-1">
                      URL de Instagram
                    </label>
                    <input
                      id="set-ig-url"
                      type="url"
                      value={draftSettings.instagramUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="set-ig-bio" className="block text-xs font-semibold text-stone-700 mb-1">
                    Descripción en la tarjeta de Instagram
                  </label>
                  <input
                    id="set-ig-bio"
                    type="text"
                    value={draftSettings.instagramBio}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, instagramBio: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="set-bizum" className="block text-xs font-semibold text-stone-700 mb-1">
                      Teléfono para Bizum
                    </label>
                    <input
                      id="set-bizum"
                      type="text"
                      value={draftSettings.bizumPhone}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, bizumPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-wa" className="block text-xs font-semibold text-stone-700 mb-1">
                      WhatsApp con prefijo país (ej. 34612345678)
                    </label>
                    <input
                      id="set-wa"
                      type="text"
                      value={draftSettings.whatsappPhone}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, whatsappPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="set-iban" className="block text-xs font-semibold text-stone-700 mb-1">
                      IBAN bancario
                    </label>
                    <input
                      id="set-iban"
                      type="text"
                      value={draftSettings.iban}
                      onChange={(e) => setDraftSettings({ ...draftSettings, iban: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-pay" className="block text-xs font-semibold text-stone-700 mb-1">
                      Enlace Stripe / PayPal (opcional)
                    </label>
                    <input
                      id="set-pay"
                      type="url"
                      value={draftSettings.stripeOrPaypalUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, stripeOrPaypalUrl: e.target.value })
                      }
                      placeholder="https://buy.stripe.com/..."
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-50"
                >
                  {savingSettings ? 'Guardando...' : 'Guardar en Supabase'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
