import { useContext, useState, useRef, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { NotificationContext } from "../../context/NotificationContext";
import {
  FaBell,
  FaUserCircle,
  FaChevronDown,
  FaSignOutAlt,
  FaUser,
  FaKey,
  FaCog,
  FaPaintBrush,
  FaCheck,
} from "react-icons/fa";
import { useTheme } from "../../context/ThemeContext";
import { io } from "socket.io-client";

// ⭐ Receive props from LayoutAdmin
const Navbar = ({ currentTheme, onThemeChange }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [showMenu, setShowMenu] = useState(false);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);

  const menuRef = useRef(null);
  const themeRef = useRef(null);
  const socketRef = useRef(null);

  const { unreadCount, setUnreadCount, addNotification } =
    useContext(NotificationContext);

  const { themeColor } = useTheme();

  const [idlePopup, setIdlePopup] = useState(null);

  // 🧹 Close dropdowns on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setShowThemeDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // ⭐ Socket connection (fixed memory leak)
  useEffect(() => {
    if (!user) return;

    socketRef.current = io(
      import.meta.env.VITE_BACKEND_URL || "http://localhost:5000",
      { transports: ["websocket"] }
    );

    socketRef.current.on("connect", () => {
      socketRef.current.emit("register", "admin");
    });

    socketRef.current.on("admin-notification", (data) => {
      if (data.title === "Employee Idle Alert") {
        setIdlePopup(data);
        setTimeout(() => setIdlePopup(null), 6000);
      }

      addNotification(data);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      {idlePopup && (
        <div className="fixed top-20 right-4 z-[10000] bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg w-80 animate-slide-in">
          <strong className="font-bold flex items-center gap-2">
            <FaBell className="text-red-600" />
            {idlePopup.title}
          </strong>

          <p className="text-sm mt-1">{idlePopup.message}</p>

          <button
            onClick={() => navigate("/admin/notifications")}
            className="mt-3 text-blue-600 text-sm font-semibold underline"
          >
            View Notification →
          </button>
        </div>
      )}

      <nav
        className="h-16 flex items-center justify-between px-6 shadow-lg relative z-40"
        style={{ backgroundColor: themeColor }}
      >
        <h1 className="text-2xl font-bold text-white tracking-wide drop-shadow"></h1>

        <div className="flex items-center gap-6">
          {/* 🎨 Theme Selector */}
          <div className="relative" ref={themeRef}>
            <div
              className="cursor-pointer group p-1"
              onClick={(e) => {
                e.stopPropagation();
                setShowThemeDropdown(!showThemeDropdown);
              }}
            >
              <FaPaintBrush className="text-xl text-white group-hover:text-yellow-300 transition" />
            </div>

            {showThemeDropdown && (
              <div className="absolute top-10 right-0 bg-white border rounded-lg shadow-xl w-48 z-50 animate-fade-in py-2">
                <div className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b mb-1">
                  Background
                </div>

                {[
                  { id: "bubbles", label: "Bubbles Theme" },
                  { id: "image", label: "Green Theme" },
                  { id: "white", label: "Default White" },
                ].map((t) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      onThemeChange(t.id);
                      setShowThemeDropdown(false);
                    }}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-blue-50 cursor-pointer transition text-sm text-gray-700 font-medium"
                  >
                    {t.label}

                    {currentTheme === t.id && (
                      <FaCheck className="text-blue-500 text-xs" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 🔔 Notifications */}
          <div
            className="relative cursor-pointer group"
            onClick={() => navigate("/admin/notifications")}
          >
            <FaBell className="text-2xl text-white group-hover:text-yellow-300 transition" />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce shadow-lg">
                {unreadCount}
              </span>
            )}
          </div>

          {/* 👤 User Menu */}
          <div
            ref={menuRef}
            className="relative flex items-center gap-2 cursor-pointer select-none"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu((prev) => !prev);
            }}
          >
            <FaUserCircle className="text-3xl text-white shadow" />

            <span className="text-white font-semibold hidden md:inline">
              {user?.name || "Admin"}
            </span>

            <FaChevronDown
              className={`text-white ml-1 transition-transform duration-200 ${
                showMenu ? "rotate-180" : ""
              }`}
            />

            {showMenu && (
              <div className="absolute top-12 right-0 bg-white border rounded-lg shadow-lg w-56 z-50 text-base animate-fade-in">
                <div
                  onClick={() => {
                    navigate("/admin/profile");
                    setShowMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 cursor-pointer transition"
                >
                  <FaUser className="text-blue-600" />
                  View Profile
                </div>

                <div
                  onClick={() => {
                    navigate("/admin/change-password");
                    setShowMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 cursor-pointer transition"
                >
                  <FaKey className="text-blue-600" />
                  Change Password
                </div>

                <div
                  onClick={() => {
                    navigate("/admin/rules");
                    setShowMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 cursor-pointer transition border-t"
                >
                  <FaCog className="text-blue-600" />
                  Company Rules
                </div>

                <div
                  onClick={() => {
                    handleLogout();
                    setShowMenu(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-blue-50 cursor-pointer transition border-t"
                >
                  <FaSignOutAlt />
                  Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;