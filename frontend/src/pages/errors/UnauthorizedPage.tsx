import {
  Link,
} from "react-router-dom";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="text-center">
        <div className="text-7xl font-bold text-red-500">
          403
        </div>

        <h1 className="mt-4 text-2xl font-bold">
          Access Denied
        </h1>

        <p className="mt-2 text-slate-500">
          You do not have permission to access this page.
        </p>

        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}