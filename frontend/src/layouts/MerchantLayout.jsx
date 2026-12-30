import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Store,
  CreditCard,
  Truck,
  ChartNoAxesCombined,
  Settings,
  Menu,
  X,
  Boxes,
  ExternalLink,
  ChevronRight,
  FolderOpen,
  LogOut,
} from "lucide-react";
import useAuthStore from "../store/authStore";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, end: true },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Products", path: "/dashboard/products", icon: Package },
      { label: "Inventory", path: "/dashboard/inventory", icon: Boxes },
      { label: "Categories", path: "/dashboard/categories", icon: FolderOpen },
      { label: "Orders", path: "/dashboard/orders", icon: ShoppingBag },
      { label: "Customers", path: "/dashboard/customers", icon: Users },
    ],
  },
  {
    title: "BUSINESS",
    items: [
      { label: "Analytics", path: "/dashboard/analytics", icon: ChartNoAxesCombined },
      { label: "Payments", path: "/dashboard/payments", icon: CreditCard },
      { label: "Delivery", path: "/dashboard/delivery", icon: Truck },
      { label: "Settings", path: "/dashboard/settings", icon: Settings },
    ],
  },
];

const MerchantLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const isLoading = useAuthStore((state) => state.isLoading);

  const currentPage =
    navigation.flatMap((section) => section.items).find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path)
    )?.label || "Dashboard";

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4FA] text-[#2D1A38]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-[#24152D]/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-[#E7DCEC] bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#EFE7F2] px-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={closeSidebar}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#76528B] text-lg font-bold text-white">
              W
            </span>
            <span className="text-[21px] font-extrabold tracking-tight text-[#2D1A38]">
              wavebuy<span className="text-[#76528B]">.</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-2 text-slate-500 hover:bg-[#F5EFF8] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-[#EFE7F2] px-5 py-5">
          <div className="flex items-center gap-3 rounded-xl bg-[#F5EFF8] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9DCED] text-[#76528B]">
              <Store size={19} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#88798E]">Merchant workspace</p>
              <p className="truncate text-sm font-semibold text-[#2D1A38]">
                Your business
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((section) => (
            <div key={section.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[#A596AA]">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={closeSidebar}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200 ${
                          isActive
                            ? "bg-[#F0E6F4] text-[#76528B]"
                            : "text-[#67596D] hover:bg-[#F8F4FA] hover:text-[#76528B]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.3 : 1.8}
                          />
                          <span className="flex-1">{item.label}</span>
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#76528B]" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#EFE7F2] p-4">
          <Link
            to="/"
            className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-[#67596D] transition hover:bg-[#F5EFF8] hover:text-[#76528B]"
          >
            <span className="flex items-center gap-3">
              <ExternalLink size={17} />
              Visit Wavebuy
            </span>
            <ChevronRight size={16} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#67596D] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E7DCEC] bg-white/95 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#E7DCEC] p-2 text-[#2D1A38] hover:bg-[#F5EFF8] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-[11px] font-medium text-[#A596AA]">
                MERCHANT WORKSPACE
              </p>
              <h1 className="text-base font-bold text-[#2D1A38]">
                {currentPage}
              </h1>
            </div>
          </div>

          <Link
            to="/dashboard/settings"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7DCEC] bg-[#F8F4FA] text-[#76528B] transition hover:bg-[#E9DCED]"
            aria-label="Settings"
          >
            <Settings size={18} />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1600px] min-w-0 p-3 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MerchantLayout;
