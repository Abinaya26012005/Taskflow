import React, { useEffect, useState } from "react";
import {
  LINK_CLASSES,
  PRODUCTIVITY_CARD,
  SIDEBAR_CLASSES,
  TIP_CARD,
  menuItems,
} from "../assets/dummy";
import { Lightbulb, Menu, Sparkles, X } from "lucide-react";
import { NavLink } from "react-router-dom";

const Sidebar = ({ user, tasks }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter((t) => t.completed).length || 0;
  const productivity =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const username = user?.name || "User";
  const initial = username.charAt(0).toUpperCase();

  // Lock scroll when mobile sidebar is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "auto";
    return () => (document.body.style.overflow = "auto");
  }, [mobileOpen]);

  const renderMenuItems = (isMobile = false) => (
    <ul className="space-y-2 pt-4">
      {menuItems.map(({ text, path, icon }) => (
        <li key={text}>
          <NavLink
            to={path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              [
                LINK_CLASSES.base,
                isActive ? LINK_CLASSES.active : LINK_CLASSES.inactive,
                isMobile ? "justify-start" : "lg:justify-start",
              ].join(" ")
            }
          >
            <span className={LINK_CLASSES.icon}>{icon}</span>
            <span
              className={`${
                isMobile ? "block" : "hidden lg:block"
              } ${LINK_CLASSES.text}`}
            >
              {text}
            </span>
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className={SIDEBAR_CLASSES.desktop}>
        {/* USER HEADER */}
        <div className="p-5 border-b border-purple-100 hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
              {initial}
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-800">
                Hey, {username}
              </p>
              <p className="text-sm text-purple-500 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Let’s crush some tasks!
              </p>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-4 space-y-6 overflow-y-auto flex-1">
          {/* PRODUCTIVITY */}
          <div className={PRODUCTIVITY_CARD.container}>
            <div className={PRODUCTIVITY_CARD.header}>
              <h3 className={PRODUCTIVITY_CARD.label}>PRODUCTIVITY</h3>
              <span className={PRODUCTIVITY_CARD.badge}>
                {productivity}%
              </span>
            </div>

            <div className={PRODUCTIVITY_CARD.barBg}>
              <div
                className={PRODUCTIVITY_CARD.barFg}
                style={{ width: `${productivity}%` }}
              />
            </div>
          </div>

          {/* MENU */}
          {renderMenuItems()}

          {/* TIP CARD */}
          <div className="mt-auto hidden lg:block">
            <div className={TIP_CARD.container}>
              <div className="flex items-start gap-3">
                <div className={TIP_CARD.iconWrapper}>
                  <Lightbulb className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className={TIP_CARD.title}>Pro Tip</h3>
                  <p className={TIP_CARD.text}>
                    Use keyboard shortcuts to boost productivity!
                  </p>
                  <p className="mt-2 text-sm text-purple-500">
                    Stay organized. Stay productive.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= MOBILE MENU BUTTON ================= */}
      {!mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          className={SIDEBAR_CLASSES.mobileButton}
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* ================= MOBILE SIDEBAR ================= */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />

          <aside className="relative w-72 h-full bg-white shadow-xl p-5">
            <button
              className="absolute top-4 right-4"
              onClick={() => setMobileOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                {initial}
              </div>
              <div>
                <p className="font-semibold">{username}</p>
                <p className="text-sm text-purple-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Let’s crush tasks!
                </p>
              </div>
            </div>

            {renderMenuItems(true)}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
