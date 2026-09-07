import { Routes, Route } from "react-router-dom";

import AppLayout from "@/components/layout/AppLayout";

import Dashboard from "./pages/Dashboard";
import AddAssociate from "./pages/AddAssociate";
import AssociateDetails from "./pages/AssociateDetails";
import EditAssociate from "./pages/EditAssociate";

function App() {
  return (
    <AppLayout>
      <Routes>

        <Route path="/" element={<Dashboard />} />

        <Route path="/add-associate" element={<AddAssociate />} />

        <Route path="/associate/:id" element={<AssociateDetails />} />

        <Route path="/edit-associate/:id" element={<EditAssociate />} />

      </Routes>
    </AppLayout>
  );
}

export default App;
