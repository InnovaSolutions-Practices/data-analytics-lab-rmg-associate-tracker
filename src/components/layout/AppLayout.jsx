import Navbar from "./Navbar";

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Page content */}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}

export default AppLayout;