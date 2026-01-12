export default function Header() {
  return (
    <header className="bg-white shadow-md flex justify-between items-center px-6 py-4">
      <h1 className="text-2xl font-bold text-indigo-600">PG Admin</h1>
      <div className="flex items-center space-x-4">
        <span className="text-gray-600">Hello, Admin</span>
        <img
          src="https://i.pravatar.cc/40"
          alt="profile"
          className="w-10 h-10 rounded-full border"
        />
      </div>
    </header>
  );
}
