import { ArrowLeft, Mail, Pencil, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

import ProfileAvatar from "./ProfileAvatar";
import StatusBadge from "../StatusBadge";
import { Button } from "@/components/ui/button";

function AssociateHeader({ associate, isEditMode, onToggleEdit }) {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white shadow-[0_20px_50px_-20px_rgba(37,99,235,0.35)]">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-indigo-600/5 to-violet-600/10" />
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl" />
      <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600" />

      <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex items-center gap-5">
          <ProfileAvatar name={associate.name} />

          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-full border-slate-200 bg-white/80"
                onClick={() => navigate("/")}
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
              <StatusBadge status={associate.status} />
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              {associate.name}
            </h1>

            <p className="mt-1 text-sm font-semibold text-indigo-600">
              Employee ID · {associate.empId}
            </p>

            <div className="mt-3 flex flex-wrap gap-3">
              {associate.email && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-indigo-500" />
                  {associate.email}
                </span>
              )}
              {associate.phone && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-indigo-500" />
                  {associate.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <Button
          type="button"
          onClick={onToggleEdit}
          variant={isEditMode ? "outline" : "default"}
          className={
            isEditMode
              ? "rounded-xl"
              : "rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 shadow-lg shadow-indigo-500/30 hover:from-blue-700 hover:to-indigo-700"
          }
        >
          <Pencil className="mr-2 h-4 w-4" />
          {isEditMode ? "Cancel Edit" : "Edit Profile"}
        </Button>
      </div>
    </div>
  );
}

export default AssociateHeader;
