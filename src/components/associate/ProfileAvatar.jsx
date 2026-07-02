function ProfileAvatar({ name }) {
  const initials = name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
      {initials}
    </div>
  );
}

export default ProfileAvatar;