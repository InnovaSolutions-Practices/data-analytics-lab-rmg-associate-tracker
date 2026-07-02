import ProfileAvatar from "./ProfileAvatar";
import StatusBadge from "../StatusBadge";

function AssociateHeader({ associate, isEditMode, onToggleEdit }) {
    return (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                
                <div className="flex items-center gap-5">
                    <ProfileAvatar name={associate.name} />

                    <div>
                        <h1 className="text-2xl font-bold">
                            {associate.name}
                        </h1>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                            <span>Emp {associate.empId}</span>
                            <span>•</span>
                            <span>{associate.email}</span>
                            <span>•</span>
                            <span>{associate.phone}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <StatusBadge status={associate.status} />

                    <button
                        onClick={onToggleEdit}
                        className={`px-4 py-2 text-sm rounded-lg border transition
                            ${isEditMode
                                ? "bg-red-50 text-red-600 border-red-200"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                    >
                        {isEditMode ? "Cancel Edit" : "Edit Profile"}
                    </button>
                </div>

            </div>
        </div>
    );
}

export default AssociateHeader;