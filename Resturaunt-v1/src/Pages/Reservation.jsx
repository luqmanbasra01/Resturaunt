import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function isValidReservationTime(time) {
    if (!time) {
        return false;
    }
    const [hours, minutes] = time.split(":").map(Number);
    const minutesAfterMidnight = hours * 60 + minutes;
    return (
        (minutesAfterMidnight >= 12 * 60 || minutesAfterMidnight <= 2 * 60) &&
        minutes % 10 === 0
    );
}

export default function Reservation() {
    const [selectedTime, setSelectedTime] = useState("");
    const [selectedSeating, setSelectedSeating] = useState("Indoor");
    const [bookingNotice, setBookingNotice] = useState("");
    const [bookingError, setBookingError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [timeError, setTimeError] = useState("");
    const seatingOptions = ["Indoor", "Outdoor", "Family area"];

    if (isSubmitted) {
        return (
            <main className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-black px-6 text-center text-white">
                <div className="max-w-xl">
                    <h1 className="text-4xl font-extrabold sm:text-5xl">Reservation successful</h1>
                    <p className="mt-4 text-lg">
                        We will call you 24 hours prior to confirm your reservation.
                    </p>
                    <Link
                        to="/"
                        className="mt-8 inline-flex rounded-md bg-gray-100 px-6 py-3 font-bold text-black transition hover:bg-white"
                    >
                        Go to main page
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <div className="min-h-[60vh] bg-gray-100 px-4 py-8 sm:px-8">
            <div className="mx-auto mt-8 grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-[2fr_3fr]">
                <div className="w-full">
                    <p className="py-0 m-0 mb-1 ml-1 max-w-xl text-lg font-bold uppercase text-black">
                        Dine with us.
                    </p>
                    <h1 className="  m-0 text-left text-5xl font-extrabold text-black sm:text-7xl">
                       Burgers
                    </h1>
                     <h1 className="pt-0 m-0 text-left text-5xl font-extrabold text-black sm:text-7xl">
                       Taste Better
                    </h1>
                     <h1 className="pt-0 m-0 text-left text-5xl font-extrabold tracking-tight text-[#6B7280] sm:text-7xl">
                       Together.
                    </h1>
                    <p className="m-0 mt-8 ml-1 max-w-xl text-md leading-relaxed font-bold uppercase text-gray-700">
                        Smashed beef burgers, crispy fries and fast-food favourites, hot off the grill. Book a table for you and your crew, and we will have it ready when you walk in.
                    </p>
                    <hr className="my-6 border-t border-black/50"/>
                        <div className="mt-8 grid w-full grid-cols-1 gap-y-6 sm:grid-cols-3 sm:gap-y-0">
                            <div className="text-center">
                            <h1 className="text-2xl font-extrabold text-gray-800">OPEN DAILY</h1>
                            <p className="m-0 mt-8 w-full text-center text-md leading-relaxed font-bold uppercase text-gray-700">
                        12PM - 2AM
                    </p></div>

                            <div className="text-center">
                            <h1 className="text-2xl font-extrabold text-gray-800">LOCATION</h1>
                            <p className="m-0 mt-8 w-full text-center text-md leading-relaxed font-bold uppercase text-gray-700">
                        Arfa Tower Main Boulevard
                    </p></div>

                            <div className="text-center">
                            <h1 className="text-2xl font-extrabold text-gray-800">CALL</h1>
                            <p className="m-0 mt-8 w-full text-center text-md leading-relaxed font-bold uppercase text-gray-700">
                                <a href="tel:0421234567" className="text-inherit hover:underline">
                                    042-123-4567
                                </a>
                    </p></div>


                        </div>
                </div>
                <div className="w-full rounded-lg border border-black bg-black px-5 py-6 sm:px-8">
                    <h2 className="m-0 text-3xl font-extrabold uppercase text-white sm:text-4xl">
                        Reserve a table
                    </h2>
                    <p className="m-0 mt-2 text-sm text-white">
                        Takes under a minute. We will confirm by phone or email.
                    </p>

                    <form
                        className="mt-6 space-y-5"
                        onSubmit={async (event) => {
                            event.preventDefault();
                            if (!isValidReservationTime(selectedTime)) {
                                setBookingNotice("");
                                setTimeError(
                                    "Please select a time between 12 PM and 2 AM in 10-minute increments.",
                                );
                                return;
                            }
                            setTimeError("");
                            setBookingNotice("");
                            setBookingError("");
                            setIsSubmitting(true);

                            const form = event.currentTarget;
                            try {
                                const response = await fetch(`${API_URL}/api/reservations`, {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify(Object.fromEntries(new FormData(form))),
                                });
                                const result = await response.json();
                                if (!response.ok) {
                                    throw new Error(result.error || "Could not submit the reservation.");
                                }
                                setBookingNotice(result.message || "Reservation request submitted.");
                                setIsSubmitted(true);
                            } catch (error) {
                                setBookingError(
                                    error instanceof Error
                                        ? error.message
                                        : "Could not submit the reservation.",
                                );
                            } finally {
                                setIsSubmitting(false);
                            }
                        }}
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-white">
                                Full name
                                <input
                                    className="mt-2 w-full rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm font-normal normal-case text-black placeholder:text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                    name="name"
                                    type="text"
                                    placeholder="Your name"
                                    autoComplete="name"
                                    required
                                />
                            </label>
                            <label className="block text-xs font-bold uppercase tracking-wider text-white">
                                Phone
                                <input
                                    className="mt-2 w-full rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm font-normal normal-case text-black placeholder:text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                    name="phone"
                                    type="tel"
                                    placeholder="03XX XXXXXXX"
                                    autoComplete="tel"
                                    required
                                />
                            </label>
                        </div>

                        <label className="block text-xs font-bold uppercase tracking-wider text-white">
                            Email
                            <input
                                className="mt-2 w-full rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm font-normal normal-case text-black placeholder:text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                name="email"
                                type="email"
                                placeholder="you@email.com"
                                autoComplete="email"
                                required
                            />
                        </label>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-white">
                                Date
                                <input
                                    className="mt-2 w-full rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm font-normal text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                    name="date"
                                    type="date"
                                    onClick={(event) => {
                                        if (typeof event.currentTarget.showPicker === "function") {
                                            event.currentTarget.showPicker();
                                        }
                                    }}
                                    required
                                />
                            </label>
                            <label className="block text-xs font-bold uppercase tracking-wider text-white">
                                Guests
                                <select
                                    className="mt-2 w-full rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm font-normal text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                    name="guests"
                                    defaultValue="4"
                                >
                                    {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                                        <option key={count} value={count}>
                                            {count} {count === 1 ? "guest" : "guests"}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <fieldset>
                            <legend className="text-xs font-bold uppercase tracking-wider text-white">
                                Time (12 PM - 2 AM)
                            </legend>
                            <input
                                className="mt-2 w-full rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                name="time"
                                type="time"
                                min="00:00"
                                step={600}
                                value={selectedTime}
                                onChange={(event) => {
                                    const time = event.currentTarget.value;
                                    setSelectedTime(time);
                                    if (isValidReservationTime(time)) {
                                        setTimeError("");
                                    }
                                }}
                                onClick={(event) => {
                                    if (typeof event.currentTarget.showPicker === "function") {
                                        event.currentTarget.showPicker();
                                    }
                                }}
                                onInvalid={(event) => {
                                    if (!isValidReservationTime(event.currentTarget.value)) {
                                        event.preventDefault();
                                        setTimeError(
                                            "Please select a time between 12 PM and 2 AM in 10-minute increments.",
                                        );
                                    }
                                }}
                            />
                            {timeError && (
                                <p className="mt-2 text-sm font-semibold text-red-600" role="alert">
                                    {timeError}
                                </p>
                            )}
                        </fieldset>

                        <fieldset>
                            <legend className="text-xs font-bold uppercase tracking-wider text-white">
                                Seating
                            </legend>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {seatingOptions.map((option) => (
                                    <label key={option} className="cursor-pointer">
                                        <input
                                            className="peer sr-only"
                                            type="radio"
                                            name="seating"
                                            value={option}
                                            checked={selectedSeating === option}
                                            onChange={() => setSelectedSeating(option)}
                                        />
                                        <span className="block rounded-md border border-gray-200 bg-black px-3 py-2 text-sm text-white transition hover:bg-gray-100 hover:text-black peer-checked:bg-gray-100 peer-checked:text-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-200">
                                            {option}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <label className="block text-xs font-bold uppercase tracking-wider text-white">
                            Special request <span className="font-normal normal-case">(optional)</span>
                            <textarea
                                className="mt-2 min-h-24 w-full resize-y rounded-md border border-black bg-gray-100 px-3 py-2.5 text-sm font-normal normal-case text-black placeholder:text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200"
                                name="specialRequest"
                                placeholder="Birthday, high chair, allergies..."
                            />
                        </label>

                        <button
                            disabled={isSubmitting}
                            className="w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-3 font-bold text-black transition hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-200"
                            type="submit"
                        >
                            {isSubmitting ? "Submitting..." : "Confirm reservation"}
                        </button>
                        {bookingError && (
                            <p className="m-0 text-center text-sm font-semibold text-red-400" role="alert">
                                {bookingError}
                            </p>
                        )}
                        {bookingNotice && (
                            <p className="m-0 text-center text-sm font-semibold text-white" role="status">
                                {bookingNotice}
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}