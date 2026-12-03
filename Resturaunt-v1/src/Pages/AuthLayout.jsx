import loginImage from "../assets/Code_Generated_Image.png";

export default function AuthLayout({ title, description, children }) {
  return (
    <div className="flex min-h-[calc(100dvh-6rem)] w-full flex-col bg-gray-50 sm:min-h-[calc(100dvh-5.5rem)] sm:flex-row">
      <main className="flex w-full items-center justify-center bg-white px-4 py-2 text-center sm:w-1/2 sm:px-6 sm:py-3">
        <div className="w-full max-w-md rounded-lg bg-white p-3 shadow-lg sm:p-4">
          <h1 className="m-0 pb-1 text-2xl font-extrabold">{title}</h1>
          <p className="m-0 text-base font-bold">{description}</p>
          {children}
        </div>
      </main>
      <div className="hidden w-1/2 sm:block">
        <img
          src={loginImage}
          alt="Restaurant dining"
          className="h-[calc(100dvh-6rem)] w-full object-cover sm:h-[calc(100dvh-5.5rem)]"
        />
      </div>
    </div>
  );
}
