'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { getStoredUser } from '@/lib/auth-client';

interface LiveRoom {
  id: string;
  name: string;
  basePrice: number | string;
}

interface LiveHotel {
  id: string;
  name: string;
  city: string;
  rooms: LiveRoom[];
}

export default function BookingPage() {
  const router = useRouter();
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [hotels, setHotels] = useState<LiveHotel[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [checkInDate, setCheckInDate] = useState('2026-12-20');
  const [nights, setNights] = useState(2);
  const [roomsCount, setRoomsCount] = useState(1);
  const [couponCode, setCouponCode] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setGuestName((prev) => prev || user.fullName || '');
      setGuestEmail((prev) => prev || user.email || '');
    }

    fetch(`${apiUrl}/hotels/search`)
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => {
        const list: LiveHotel[] = data?.items ?? [];
        setHotels(list);
        const firstHotel = list[0];
        if (firstHotel) {
          setSelectedHotelId(firstHotel.id);
          const firstRoom = firstHotel.rooms?.[0];
          if (firstRoom) {
            setSelectedRoomId(firstRoom.id);
          }
        }
      })
      .catch(() => setHotels([]));
  }, [apiUrl]);

  const currentHotel = useMemo(
    () => hotels.find((h) => h.id === selectedHotelId) ?? hotels[0],
    [hotels, selectedHotelId],
  );
  const availableRooms = currentHotel?.rooms ?? [];
  const currentRoom = useMemo(
    () =>
      availableRooms.find((r) => r.id === selectedRoomId) ?? availableRooms[0],
    [availableRooms, selectedRoomId],
  );

  const roomPrice = currentRoom ? Number(currentRoom.basePrice) : 6499;
  const subtotal = roomPrice * nights * roomsCount;
  const discount =
    couponCode.trim().toUpperCase() === 'COAST20'
      ? Math.round(subtotal * 0.2)
      : 0;
  const taxes = Math.round((subtotal - discount) * 0.12);
  const finalTotal = subtotal - discount + taxes;

  function handleProceed(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedTerms) return;

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkIn.getTime() + nights * 86400000);

    if (typeof window !== 'undefined' && currentHotel && currentRoom) {
      sessionStorage.setItem(
        'pending_booking',
        JSON.stringify({
          hotelId: currentHotel.id,
          hotelName: currentHotel.name,
          roomId: currentRoom.id,
          roomName: currentRoom.name,
          checkIn: checkIn.toISOString(),
          checkOut: checkOut.toISOString(),
          roomsCount,
          couponCode: couponCode.trim() || undefined,
          guests: [
            {
              fullName: guestName.trim() || 'Guest',
              email: guestEmail.trim() || undefined,
              isPrimary: true,
            },
          ],
          finalTotal,
        }),
      );
    }

    router.push(`/checkout?total=${finalTotal}`);
  }

  return (
    <MainLayout>
      <section className="py-12">
        <MainContainer className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <form
            onSubmit={handleProceed}
            className="space-y-6 rounded-2xl border bg-[#111610] p-6 shadow-sm"
          >
            <h1 className="text-2xl font-bold text-white">
              Complete Your Booking
            </h1>

            {hotels.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">
                    Hotel
                  </label>
                  <select
                    value={currentHotel?.id ?? ''}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedHotelId(nextId);
                      const found = hotels.find((h) => h.id === nextId);
                      setSelectedRoomId(found?.rooms?.[0]?.id ?? '');
                    }}
                    className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">
                    Room Category
                  </label>
                  <select
                    value={currentRoom?.id ?? ''}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    {availableRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} (₹{Number(r.basePrice).toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  Check-In Date
                </label>
                <input
                  type="date"
                  required
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  Nights
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={nights}
                  onChange={(e) =>
                    setNights(Math.max(1, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={roomsCount}
                  onChange={(e) =>
                    setRoomsCount(Math.max(1, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-4 border-t border-white/10 pt-5">
              <h2 className="text-lg font-semibold">Guest Details</h2>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  Primary Guest Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Full name as on ID"
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-5">
              <label className="block text-xs font-semibold uppercase">
                Promo / Coupon Code
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Try COAST20"
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm uppercase outline-none focus:border-primary"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="accent-primary"
              />
              <span>I accept the booking terms and cancellation policy.</span>
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
            >
              Proceed to Checkout
            </button>
          </form>

          <aside className="h-fit space-y-4 rounded-2xl border bg-[#111610] p-6">
            <h2 className="text-lg font-semibold">Price Breakdown</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  ₹{roomPrice.toLocaleString('en-IN')} &times; {nights} nights
                  &times; {roomsCount} room
                </span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-emerald-400">
                  <span>Coupon Discount</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Taxes (12% GST)</span>
                <span>₹{taxes.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold">
                <span>Final Total</span>
                <span className="text-primary">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </aside>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
