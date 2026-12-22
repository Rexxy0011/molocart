import { Outlet, Link, NavLink } from "react-router-dom";
import { assets } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import { toast } from "react-hot-toast";

const SellerLayout = () => {
  const {
    setSellerToken,
    setIsSeller,
    isDemoSeller,
    setIsDemoSeller,
    navigate,
    axios,
  } = useAppContext();

  const sidebarLinks = [
    { name: "Add product", path: "/seller", icon: assets.add_icon },
    {
      name: "Product List",
      path: "/seller/product-list",
      icon: assets.product_list_icon,
    },
    { name: "orders", path: "/seller/orders", icon: assets.order_icon },
  ];

  const logout = () => {
    axios.get("/api/seller/logout").catch(() => {});
    setSellerToken(null);
    setIsSeller(false);
    setIsDemoSeller(false);
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <>
      <div className="flex items-center justify-between px-4 md:px-8 border-b border-gray-300 py-3 bg-white">
        <Link to="/">
          <img
            className="cursor-pointer w-34 md:w-38"
            src={assets.logo}
            alt="logo"
          />
        </Link>
        <div className="flex items-center gap-4 text-gray-500">
          <div className="flex items-center gap-2">
            <p>{isDemoSeller ? "Hi! Demo Admin" : "Hi! Admin"}</p>
            {isDemoSeller && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                Read-Only
              </span>
            )}
          </div>
          <button
            onClick={logout}
            className="border rounded-full text-sm px-4 py-1 cursor-pointer hover:bg-gray-50 transition"
          >
            Logout
          </button>
        </div>
      </div>

      {isDemoSeller && (
        <div
          role="status"
          className="px-4 md:px-8 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs sm:text-sm flex items-center gap-2"
        >
          <span aria-hidden="true">🔒</span>
          <p>
            <span className="font-semibold">Demo Admin Mode (Read-Only)</span> —
            Explore all dashboards and data freely. Edits, uploads, and
            deletions are disabled.
          </p>
        </div>
      )}

      <div className="flex">
        <div className="md:w-64 w-16 border-r h-[95vh] text-base border-gray-300 pt-4 flex flex-col">
          {sidebarLinks.map((item) => (
            <NavLink
              to={item.path}
              key={item.name}
              end={item.path === "/seller"}
              className={({ isActive }) => `flex items-center py-3 px-4 gap-3 
                          ${
                            isActive
                              ? "border-r-4 md:border-r-[6px] bg-primary/10 border-primary text-primary"
                              : "hover:bg-gray-100/90 border-white"
                          }`}
            >
              <img src={item.icon} alt="" className="w-7 h-7" />
              <p className="md:block hidden text-center">{item.name}</p>
            </NavLink>
          ))}
        </div>
        <Outlet />
      </div>
    </>
  );
};
export default SellerLayout;
