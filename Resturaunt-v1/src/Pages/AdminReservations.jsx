import { useEffect, useState } from "react";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
}

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadReservations() {
      try {
        const response = await fetch(`${API_URL}/api/admin/reservations`, {
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load reservations.");
        }
        if (isMounted) {
          setReservations(result.reservations);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(error instanceof Error ? error.message : "Could not load reservations.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadReservations();
    return () => {
      isMounted = false;
    };
  }, []);

  async function updateStatus(reservation, status) {
    if (
      status === "cancelled" &&
      !window.confirm(`Cancel the reservation for ${reservation.name}?`)
    ) {
      return;
    }

    setUpdatingId(reservation.id);
    try {
      const response = await fetch(
        `${API_URL}/api/admin/reservations/${encodeURIComponent(reservation.id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not update this reservation.");
      }

      setReservations((currentReservations) =>
        currentReservations.map((currentReservation) =>
          currentReservation.id === result.reservation.id
            ? result.reservation
            : currentReservation,
        ),
      );
      toast.success(status === "approved" ? "Reservation approved." : "Reservation cancelled.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update reservation.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-extrabold">Reservations</h1>
      <p className="mt-2 text-gray-600">Review requests and approve or cancel bookings.</p>

      {isLoading ? (
        <p className="mt-8">Loading reservations...</p>
      ) : reservations.length === 0 ? (
        <p className="mt-8 rounded-lg bg-gray-50 p-6 text-gray-600">
          No reservation requests yet.
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {reservations.map((reservation) => {
            const isUpdating = updatingId === reservation.id;

            return (
              <article
                key={reservation.id}
                className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="m-0 text-xl font-bold">{reservation.name}</h2>
                    <p className="m-0 mt-1 text-sm text-gray-600">
                      {reservation.email} · {reservation.phone}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                      reservation.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : reservation.status === "cancelled"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {reservation.status}
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="font-semibold text-gray-600">Date and time</dt>
                    <dd className="mt-1">{formatDate(reservation.date)} · {formatTime(reservation.time)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-600">Guests</dt>
                    <dd className="mt-1">{reservation.guests}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-600">Seating</dt>
                    <dd className="mt-1">{reservation.seating}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-600">Special request</dt>
                    <dd className="mt-1 whitespace-pre-wrap">
                      {reservation.specialRequest || "None"}
                    </dd>
                  </div>
                </dl>

                {reservation.status !== "cancelled" && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {reservation.status === "pending" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => updateStatus(reservation, "approved")}
                        className="rounded bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        {isUpdating ? "Updating..." : "Approve"}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(reservation, "cancelled")}
                      className="rounded border border-black px-4 py-2 text-sm font-bold text-black disabled:opacity-50"
                    >
                      {isUpdating ? "Updating..." : "Cancel"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
