import { Link } from "react-router-dom";

export default function Footer({ role }) {
  return (
    <footer className="relative mt-20 flex h-110 w-full flex-col items-center bg-black px-10 font-sans">
      <h1 className="m-0 pt-5 text-3xl font-bold text-white">BRIM</h1>
      <nav className="absolute left-1/2 flex -translate-x-1/2 items-center gap-8 pt-20">
        <Link to="/" className="text-sm font-bold text-white hover:text-gray-500">HOME</Link>
        {role === "kitchen" ? (
          <Link to="/kitchen" className="text-sm font-bold text-white hover:text-gray-500">ORDERS</Link>
        ) : (
          <>
            <Link to="/order" className="text-sm font-bold text-white hover:text-gray-500">ORDER</Link>
            <Link to="/reservation" className="text-sm font-bold text-white hover:text-gray-500">RESERVATION</Link>
            <Link to="/contact" className="text-sm font-bold text-white hover:text-gray-500">CONTACT</Link>
          </>
        )}
      </nav>

      <div className="flex w-full items-start justify-evenly pt-40">
        <div className="flex w-1/3 flex-col items-center justify-center overflow-hidden text-center">
          <h2 className="m-0 text-2xl font-bold text-white">ALREADY A CUSTOMER?</h2>
          <Link
            to="/login"
            className="mt-7 flex h-11 w-25 items-center justify-center rounded-lg bg-white px-4 text-sm font-bold text-black hover:border-1 hover:border-white hover:bg-black hover:text-white"
          >
            Sign In
          </Link>
        </div>

        <div className="flex w-1/3 flex-col items-center justify-center overflow-hidden text-center">
          <h2 className="m-0 pt-0 text-2xl font-bold text-white">GET IN TOUCH:</h2>
          <p className="m-0 max-w-xl break-words pt-3 text-base font-semibold text-white">CONTACT:</p>
          <p className="m-0 max-w-xl break-words pt-1 text-base font-semibold text-white">042 111 111 111</p>
          <p className="m-0 max-w-xl break-words pt-3 text-base font-semibold text-white">EMAIL:</p>
          <p className="m-0 max-w-xl break-words pt-1 text-base font-semibold text-white">
            ceo@luqmanwaseem.wahsa.co
          </p>
        </div>

        <div className="flex w-1/3 flex-col items-center justify-center overflow-hidden text-center">
          <h2 className="m-0 text-xl font-bold text-white">DESIGNED AND DEVELOPED BY:</h2>
          <p className="m-0 max-w-xl break-words pt-3 text-base font-semibold text-white">LUQMAN WASEEM</p>
          <p className="m-0 max-w-xl break-words pt-1 text-base font-semibold text-white">
            ceo@luqmanwaseem.wahsa.co
          </p>
        </div>
      </div>
    </footer>
  );
}
