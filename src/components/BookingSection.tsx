import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
  Settings2,
} from 'lucide-react';
import { COMMERCIAL_OFFERS, WORKSHOP_INFO } from '../data/workshopData';

interface BookingReceipt {
  reference: string;
  name: string;
  email: string;
  phone: string;
  offerId: string;
  offerTitle: string;
  quantity: number;
  totalEur: number;
  discountApplied: boolean;
  paymentMethod: 'bizum' | 'transferencia' | 'tarjeta';
  giftRecipient?: string;
  notes: string;
  createdAt: string;
}

interface PaymentSettings {
  bizumPhone: string;
  whatsappPhone: string;
  iban: string;
  stripeOrPaypalUrl: string;
}

const BOOKING_STORAGE_KEY = 'maria_marcos_ultima_solicitud';
const PAYMENT_SETTINGS_KEY = 'maria_marcos_config_cobros';
const NEWSLETTER_STORAGE_KEY = 'maria_marcos_newsletter_email';

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  bizumPhone: '+34 600 000 000',
  whatsappPhone: '34600000000',
  iban: 'ES00 0000 0000 0000 0000 0000',
  stripeOrPaypalUrl: '',
};

interface BookingSectionProps {
  selectedOfferId: string;
  onChangeOfferId: (offerId: string) => void;
}

export function BookingSection({ selectedOfferId, onChangeOfferId }: BookingSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'bizum' | 'transferencia' | 'tarjeta'>('bizum');
  const [giftRecipient, setGiftRecipient] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<BookingReceipt | null>(null);

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(DEFAULT_PAYMENT_SETTINGS);
  const [editingPaymentSettings, setEditingPaymentSettings] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSaved, setNewsletterSaved] = useState<string | null>(null);
  const [newsletterError, setNewsletterError] = useState('');

  useEffect(() => {
    try {
      const savedBooking = localStorage.getItem(BOOKING_STORAGE_KEY);
      if (savedBooking) {
        setReceipt(JSON.parse(savedBooking) as BookingReceipt);
      }
      const savedPay = localStorage.getItem(PAYMENT_SETTINGS_KEY);
      if (savedPay) {
        setPaymentSettings(JSON.parse(savedPay) as PaymentSettings);
      }
      const savedNews = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
      if (savedNews) {
        setNewsletterSaved(savedNews);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentOffer =
    COMMERCIAL_OFFERS.find((o) => o.id === selectedOfferId) ?? COMMERCIAL_OFFERS[0];

  const baseSubtotal = currentOffer.priceEur * quantity;
  const discountApplied = Boolean(currentOffer.supportsMultiSeatDiscount && quantity >= 2);
  const totalEur = discountApplied ? Math.round(baseSubtotal * 0.9) : baseSubtotal;

  const handleSavePaymentSettings = (e: FormEvent) => {
    e.preventDefault();
    const cleanedWhatsapp = paymentSettings.whatsappPhone.replace(/[^\d]/g, '') || '34600000000';
    const nextSettings: PaymentSettings = {
      ...paymentSettings,
      whatsappPhone: cleanedWhatsapp,
    };
    setPaymentSettings(nextSettings);
    try {
      localStorage.setItem(PAYMENT_SETTINGS_KEY, JSON.stringify(nextSettings));
    } catch {
      // ignore
    }
    setEditingPaymentSettings(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Por favor, indica tu nombre completo.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Introduce un correo electrónico válido.');
      return;
    }

    if (trimmedPhone.replace(/\D/g, '').length < 9) {
      setError('Introduce un número de teléfono o WhatsApp válido (mínimo 9 dígitos).');
      return;
    }

    if (currentOffer.isGiftCard && giftRecipient.trim().length < 2) {
      setError('Indica el nombre de la persona que recibirá la Tarjeta Regalo.');
      return;
    }

    const refCode = `TV-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const newReceipt: BookingReceipt = {
      reference: refCode,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      offerId: currentOffer.id,
      offerTitle: currentOffer.title,
      quantity,
      totalEur,
      discountApplied,
      paymentMethod,
      giftRecipient: currentOffer.isGiftCard ? giftRecipient.trim() : undefined,
      notes: notes.trim(),
      createdAt: new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    };

    try {
      localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(newReceipt));
    } catch {
      // ignore
    }
    setReceipt(newReceipt);
  };

  const resetBooking = () => {
    try {
      localStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch {
      // ignore
    }
    setReceipt(null);
    setName('');
    setEmail('');
    setPhone('');
    setGiftRecipient('');
    setNotes('');
    setQuantity(1);
    setError('');
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const cleaned = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterError('Introduce un correo válido para recibir las próximas fechas.');
      return;
    }
    try {
      localStorage.setItem(NEWSLETTER_STORAGE_KEY, cleaned);
    } catch {
      // ignore
    }
    setNewsletterSaved(cleaned);
    setNewsletterEmail('');
  };

  const buildWhatsappHref = (r: BookingReceipt) => {
    const methodLabel =
      r.paymentMethod === 'bizum'
        ? 'Bizum'
        : r.paymentMethod === 'transferencia'
          ? 'Transferencia bancaria'
          : 'Tarjeta / Enlace de pago';
    const message = [
      `Hola María, acabo de registrar mi pedido ${r.reference}:`,
      `· Modalidad: ${r.offerTitle} (x${r.quantity})`,
      `· Importe total: ${r.totalEur} €`,
      `· Forma de pago: ${methodLabel}`,
      `· Nombre: ${r.name}`,
      r.giftRecipient ? `· Para regalo a: ${r.giftRecipient}` : '',
      r.notes ? `· Notas: ${r.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${paymentSettings.whatsappPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <section id="reserva" className="py-16 lg:py-24 bg-[#233B29] text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Venue & Direct Payment Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-medium text-stone-300 tracking-wide">
                Inscripción, Pago Directo y Contacto
              </p>
              <h2
                className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Reserva tu plaza o adquiere el material
              </h2>
              <p className="mt-4 text-sm sm:text-base text-stone-200 leading-relaxed">
                Confirma tu plaza por Bizum, transferencia o tarjeta. Las reservas de 2 o más
                plazas en el taller presencial tienen un 10 % de descuento automático.
              </p>
            </div>

            <div className="pt-6 border-t border-white/15 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">{WORKSHOP_INFO.venue}</p>
                  <p className="text-stone-300">{WORKSHOP_INFO.address}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-stone-300">Próximo taller</p>
                  <p className="mt-1 font-medium text-white">{WORKSHOP_INFO.date}</p>
                  <p className="text-xs text-stone-300 tabular-nums">{WORKSHOP_INFO.time}</p>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-stone-300">Datos de cobro activos</p>
                  <p className="mt-1 text-xs font-mono text-white tabular-nums">
                    Bizum: {paymentSettings.bizumPhone}
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditingPaymentSettings((prev) => !prev)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone-200 hover:text-white underline underline-offset-4"
                  >
                    <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {editingPaymentSettings ? 'Cerrar ajustes' : 'Configurar datos de cobro'}
                    </span>
                  </button>
                </div>
              </div>

              {editingPaymentSettings && (
                <form
                  onSubmit={handleSavePaymentSettings}
                  className="p-4 rounded-lg bg-white text-stone-900 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#1E3524]">
                    Ajustes de cobro de {WORKSHOP_INFO.facilitator}
                  </p>
                  <div>
                    <label htmlFor="cfg-bizum" className="block text-xs text-stone-600 mb-1">
                      Teléfono para Bizum
                    </label>
                    <input
                      id="cfg-bizum"
                      type="text"
                      value={paymentSettings.bizumPhone}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, bizumPhone: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs bg-[#F9F8F6] border border-stone-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-wa" className="block text-xs text-stone-600 mb-1">
                      WhatsApp con prefijo país (ej. 34612345678)
                    </label>
                    <input
                      id="cfg-wa"
                      type="text"
                      value={paymentSettings.whatsappPhone}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, whatsappPhone: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs bg-[#F9F8F6] border border-stone-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-iban" className="block text-xs text-stone-600 mb-1">
                      IBAN para transferencias
                    </label>
                    <input
                      id="cfg-iban"
                      type="text"
                      value={paymentSettings.iban}
                      onChange={(e) =>
                        setPaymentSettings({ ...paymentSettings, iban: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs bg-[#F9F8F6] border border-stone-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-stripe" className="block text-xs text-stone-600 mb-1">
                      Enlace de pago externo (Stripe / PayPal, opcional)
                    </label>
                    <input
                      id="cfg-stripe"
                      type="url"
                      value={paymentSettings.stripeOrPaypalUrl}
                      onChange={(e) =>
                        setPaymentSettings({
                          ...paymentSettings,
                          stripeOrPaypalUrl: e.target.value,
                        })
                      }
                      placeholder="https://buy.stripe.com/..."
                      className="w-full px-3 py-1.5 text-xs bg-[#F9F8F6] border border-stone-300 rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#233B29] rounded-md"
                  >
                    Guardar configuración
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Validated Checkout & Booking Form */}
          <div className="lg:col-span-7">
            <div className="bg-white text-stone-900 rounded-xl p-6 sm:p-8 border border-stone-200">
              {receipt ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3 pb-5 border-b border-stone-200">
                    <CheckCircle2
                      className="w-6 h-6 text-[#233B29] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-mono text-stone-500 tabular-nums">
                        Pedido {receipt.reference} · {receipt.createdAt}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-[#1E3524]">
                        Reserva y resumen de pago generados
                      </h3>
                      <p className="mt-1 text-sm text-stone-600">
                        Gracias, {receipt.name}. Utiliza los datos inferiores para completar el
                        abono de <strong className="font-semibold">{receipt.totalEur} €</strong> y
                        confírmalo por WhatsApp en un clic.
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F9F8F6] p-4 rounded-lg border border-stone-200">
                    <div>
                      <dt className="text-xs text-stone-500">Producto o servicio</dt>
                      <dd className="mt-0.5 font-medium text-stone-900">
                        {receipt.offerTitle} (×{receipt.quantity})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-stone-500">Importe total</dt>
                      <dd className="mt-0.5 font-mono text-lg font-semibold text-[#1E3524] tabular-nums">
                        {receipt.totalEur} €
                        {receipt.discountApplied && (
                          <span className="ml-2 text-xs font-sans font-medium text-[#9A6B2F]">
                            (10 % dto. aplicado)
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-stone-500">Datos de pago seleccionados</dt>
                      <dd className="mt-0.5 text-stone-800">
                        {receipt.paymentMethod === 'bizum' && (
                          <span>
                            Bizum al{' '}
                            <strong className="font-mono tabular-nums">
                              {paymentSettings.bizumPhone}
                            </strong>{' '}
                            (Concepto: {receipt.reference})
                          </span>
                        )}
                        {receipt.paymentMethod === 'transferencia' && (
                          <span>
                            Transferencia a{' '}
                            <strong className="font-mono tabular-nums">{paymentSettings.iban}</strong>{' '}
                            (Concepto: {receipt.reference})
                          </span>
                        )}
                        {receipt.paymentMethod === 'tarjeta' && (
                          <span>
                            {paymentSettings.stripeOrPaypalUrl
                              ? 'Pago online mediante enlace seguro.'
                              : 'Solicitar enlace de pago con tarjeta por WhatsApp.'}
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-stone-500">Contacto del cliente</dt>
                      <dd className="mt-0.5 text-stone-800">
                        {receipt.email} · <span className="font-mono">{receipt.phone}</span>
                      </dd>
                    </div>
                    {receipt.giftRecipient && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-stone-500">Tarjeta Regalo para</dt>
                        <dd className="mt-0.5 font-medium text-stone-900">
                          {receipt.giftRecipient}
                        </dd>
                      </div>
                    )}
                    {receipt.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-stone-500">Notas o alergias</dt>
                        <dd className="mt-0.5 text-stone-700">{receipt.notes}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={buildWhatsappHref(receipt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[42px]"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Confirmar por WhatsApp</span>
                    </a>

                    {receipt.paymentMethod === 'tarjeta' && paymentSettings.stripeOrPaypalUrl && (
                      <a
                        href={paymentSettings.stripeOrPaypalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E3524] bg-[#F1EFEA] hover:bg-stone-200 rounded-lg min-h-[42px]"
                      >
                        <span>Ir a pagar con tarjeta</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-stone-700 border border-stone-300 rounded-lg min-h-[42px]"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Imprimir</span>
                    </button>

                    <button
                      type="button"
                      onClick={resetBooking}
                      className="px-4 py-2.5 text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4 min-h-[42px]"
                    >
                      Nueva reserva
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-stone-200">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#1E3524]">
                        Finalizar Reserva o Compra
                      </h3>
                      <p className="mt-1 text-sm text-stone-600">
                        Selecciona la modalidad y calcula tu importe al instante.
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <span className="block text-xs text-stone-500">Total a abonar</span>
                      <span className="font-mono text-2xl font-semibold text-[#1E3524] tabular-nums">
                        {totalEur} €
                      </span>
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 text-sm font-medium text-red-900 bg-red-50 border border-red-200 rounded-lg"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-8">
                      <label
                        htmlFor="offer-select"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Modalidad seleccionada
                      </label>
                      <select
                        id="offer-select"
                        value={currentOffer.id}
                        onChange={(e) => onChangeOfferId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-[#233B29]"
                      >
                        {COMMERCIAL_OFFERS.map((offer) => (
                          <option key={offer.id} value={offer.id}>
                            {offer.title} — {offer.priceEur} €
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label
                        htmlFor="booking-qty"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Cantidad / Plazas
                      </label>
                      <select
                        id="booking-qty"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-[#233B29]"
                      >
                        {[1, 2, 3, 4].map((num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'unidad' : 'unidades'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {discountApplied && (
                    <p className="text-xs font-medium text-[#233B29] bg-[#F1EFEA] px-3.5 py-2 rounded-lg">
                      Descuento del 10 % aplicado automáticamente por reserva múltiple.
                    </p>
                  )}

                  {currentOffer.isGiftCard && (
                    <div>
                      <label
                        htmlFor="gift-recipient"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Nombre de la persona destinataria de la Tarjeta Regalo
                      </label>
                      <input
                        id="gift-recipient"
                        type="text"
                        required
                        value={giftRecipient}
                        onChange={(e) => setGiftRecipient(e.target.value)}
                        placeholder="Ej. Marta Soler"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Nombre completo
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Laura Vidal Puig"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Correo electrónico
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nombre@correo.es"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Teléfono / WhatsApp
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+34 600 000 000"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="payment-method"
                        className="block text-xs font-semibold text-stone-800 mb-1.5"
                      >
                        Forma de pago preferida
                      </label>
                      <select
                        id="payment-method"
                        value={paymentMethod}
                        onChange={(e) =>
                          setPaymentMethod(e.target.value as 'bizum' | 'transferencia' | 'tarjeta')
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      >
                        <option value="bizum">Bizum inmediato</option>
                        <option value="transferencia">Transferencia bancaria (IBAN)</option>
                        <option value="tarjeta">Tarjeta / Enlace de pago</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-semibold text-stone-800 mb-1.5"
                    >
                      Alergias, dedicatoria o comentarios (opcional)
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Intolerancias alimentarias, disponibilidad horaria o texto de dedicatoria..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-stone-500">
                      Recibirás las instrucciones exactas y confirmación directa por WhatsApp.
                    </p>
                    <button
                      type="submit"
                      className="px-6 py-3 text-sm font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      Confirmar Pedido · {totalEur} €
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Lead Capture Strip for Future Workshops & Seasonal Menus */}
        <div className="pt-8 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-3 max-w-xl">
            <Mail className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-display text-xl font-semibold text-white">
                Lista prioritaria de próximos talleres estacionales
              </h3>
              <p className="mt-1 text-sm text-stone-300">
                Déjanos tu correo para enterarte antes de las convocatorias de invierno y primavera
                en Barcelona y recibir consejos de cocina energética.
              </p>
            </div>
          </div>

          {newsletterSaved ? (
            <p className="text-sm font-medium text-stone-200 bg-white/10 px-4 py-3 rounded-lg border border-white/15">
              Correo registrado ({newsletterSaved}). Te avisaremos antes de abrir las próximas plazas.
            </p>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="w-full lg:w-auto flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Tu correo electrónico
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="tucorreo@ejemplo.es"
                  className="px-4 py-2.5 text-sm bg-white text-stone-900 rounded-lg placeholder:text-stone-500 min-w-[240px] min-h-[42px]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-[#1E3524] bg-[#F1EFEA] hover:bg-white rounded-lg whitespace-nowrap min-h-[42px]"
                >
                  Avisarme primero
                </button>
              </div>
              {newsletterError && <p className="text-xs text-red-200">{newsletterError}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
