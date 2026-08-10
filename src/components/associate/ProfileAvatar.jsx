function ProfileAvatar({ name }) {
  const initials = name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="relative">
      <div className="absolute -inset-1 rounded-[1.35rem] bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-500 opacity-70 blur-sm" />
      <div className="relative flex h-20 w-20 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-xl font-black text-white shadow-xl shadow-indigo-500/30">
        {initials}
      </div>
    </div>
  );
}

export default ProfileAvatar;
